/**
 * One Durable Object for each room.
 *
 * The object owns the room state. Every change goes through `applyCommand`.
 * Sockets use the hibernation API, so the object can sleep while they
 * stay open. See docs/architecture/server-adapter-plan.md.
 *
 * Rule for each change: do the async work first (token hashing). Then
 * load, apply, save, broadcast and answer with no `await` in between.
 * So no other event can run in the middle (NFR-42).
 */
import { DurableObject } from "cloudflare:workers";

import {
  applyCommand,
  createRoom,
  RoomRuleError,
  type RoomAction,
  type RoomCommand,
  type RoomRuleViolation,
} from "@/domain/commands";
import type { DeckType } from "@/domain/decks";
import {
  findParticipant,
  type Participant,
  type ParticipantId,
  type Room,
  type RoomId,
} from "@/domain/room";
import { viewRoomFor } from "@/domain/room-view";
import { isRecord, parseParticipantId } from "@/domain/validation";
import {
  CLOSE_ROOM_MISSING,
  PING,
  PONG,
  type CommandMessage,
  type HelloMessage,
  type JoinMessage,
  type ServerMessage,
} from "@/protocol/messages";
import { parseClientMessage, readRequestId } from "@/protocol/parse";

import { RoomStore, type StoredRoom } from "./room-store";
import { createToken, hashToken } from "./tokens";

/** The object deletes a room this long after its last change (decision 3). */
export const ROOM_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * The most joins in one room in `JOIN_WINDOW_MS`. This stops one client
 * from filling a room with fake participants in a few seconds. The count
 * is in memory: it starts again when the object sleeps, which happens
 * only when no messages come.
 */
export const JOIN_LIMIT = 10;
export const JOIN_WINDOW_MS = 60 * 1000;

/** Input of the `create` RPC from the Worker entry. */
export interface CreateRoomInput {
  roomId: RoomId;
  deckType: DeckType;
  host: Participant;
  hostTokenHash: string;
}

/**
 * Kept with each socket. It survives hibernation; class fields do not.
 * `null` = a guest socket.
 */
interface SocketAttachment {
  participantId: ParticipantId | null;
}

export class RoomObject extends DurableObject<Env> {
  readonly #store: RoomStore;
  /** Times of the recent joins, for the join limit. */
  #recentJoins: number[] = [];

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.#store = new RoomStore(ctx.storage.sql);
    // The runtime answers keep-alive pings without waking the object.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG));
  }

  /** Creates the room. Returns `false` if this room ID is taken. */
  create(input: CreateRoomInput): boolean {
    if (this.#store.hasRoom()) return false;

    const room = createRoom({
      id: input.roomId,
      deckType: input.deckType,
      host: input.host,
      now: new Date().toISOString(),
    });
    this.ctx.storage.transactionSync(() => {
      this.#store.createTables();
      this.#store.saveTokenHash(input.host.id, input.hostTokenHash);
      this.#store.saveRoom({ room, revision: 1 });
    });
    this.#resetAlarm();
    return true;
  }

  /** Accepts a socket. The Worker entry checked the request already. */
  override fetch(): Response {
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.ctx.acceptWebSocket(server);
    this.#attach(server, null);
    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(
    ws: WebSocket,
    message: string | ArrayBuffer,
  ): Promise<void> {
    const parsed =
      typeof message === "string" ? parseClientMessage(message) : null;

    if (!parsed) {
      this.#send(ws, {
        type: "error",
        requestId: typeof message === "string" ? readRequestId(message) : null,
        code: "bad-request",
      });
      return;
    }

    try {
      switch (parsed.type) {
        case "hello":
          await this.#hello(ws, parsed);
          return;
        case "join":
          await this.#join(ws, parsed);
          return;
        case "command":
          this.#command(ws, parsed);
          return;
      }
    } catch (error) {
      // Answer, so the client does not wait. The writes of a change are
      // in one transaction, so a failed change leaves the room as it was.
      console.error("A room message failed.", error);
      this.#send(ws, {
        type: "error",
        requestId: parsed.type === "hello" ? null : parsed.requestId,
        code: "server-error",
      });
    }
  }

  /** A closed socket changes nothing in the room. */
  override webSocketClose(ws: WebSocket): void {
    try {
      ws.close(1000, "Closed");
    } catch {
      // The socket is closed already.
    }
  }

  /** The retention period is over: delete the room. */
  override async alarm(): Promise<void> {
    for (const socket of this.ctx.getWebSockets()) this.#sendMissing(socket);
    await this.ctx.storage.deleteAll();
  }

  /** Binds the socket to the participant of a valid token, or to a guest. */
  async #hello(ws: WebSocket, { token }: HelloMessage): Promise<void> {
    const tokenHash = token === null ? null : await hashToken(token);

    const stored = this.#store.loadRoom();
    if (!stored) {
      this.#sendMissing(ws);
      return;
    }

    const participantId =
      tokenHash === null
        ? null
        : this.#store.findParticipantByTokenHash(tokenHash);
    const isMember =
      participantId !== null &&
      findParticipant(stored.room, participantId) !== undefined;

    this.#attach(ws, isMember ? participantId : null);
    if (tokenHash !== null && !isMember) {
      this.#send(ws, { type: "token-revoked" });
    }
    this.#sendRoom(ws, stored);
  }

  /** A guest socket joins. The server creates the participant. */
  async #join(
    ws: WebSocket,
    { requestId, name, role }: JoinMessage,
  ): Promise<void> {
    const token = createToken();
    const tokenHash = await hashToken(token);

    const stored = this.#store.loadRoom();
    if (!stored) {
      this.#sendMissing(ws);
      return;
    }

    const current = this.#participantOf(ws);
    if (current !== null && findParticipant(stored.room, current)) {
      this.#sendRuleError(ws, requestId, "already-joined");
      return;
    }

    const now = Date.now();
    this.#recentJoins = this.#recentJoins.filter(
      (time) => now - time < JOIN_WINDOW_MS,
    );
    if (this.#recentJoins.length >= JOIN_LIMIT) {
      this.#send(ws, { type: "error", requestId, code: "rate-limited" });
      return;
    }

    const participant: Participant = {
      id: crypto.randomUUID() as ParticipantId,
      name,
      role,
      joinedAt: new Date(now).toISOString(),
    };
    const room = this.#apply(ws, requestId, stored.room, {
      type: "join",
      participant,
    });
    if (!room) return;

    const saved = this.#save(room, stored.revision, () => {
      this.#store.saveTokenHash(participant.id, tokenHash);
    });
    this.#recentJoins.push(now);
    this.#attach(ws, participant.id);
    this.#broadcast(saved);
    this.#send(ws, {
      type: "joined",
      requestId,
      participantId: participant.id,
      token,
    });
  }

  /** An action from a bound socket. The actor must be the socket's participant. */
  #command(ws: WebSocket, { requestId, action }: CommandMessage): void {
    const stored = this.#store.loadRoom();
    if (!stored) {
      this.#sendMissing(ws);
      return;
    }

    // Participant IDs are visible to all. Never trust the ID in the action.
    const socketParticipant = this.#participantOf(ws);
    if (
      socketParticipant === null ||
      !findParticipant(stored.room, socketParticipant) ||
      actorOf(action) !== socketParticipant
    ) {
      this.#sendRuleError(ws, requestId, "not-a-participant");
      return;
    }

    const room = this.#apply(ws, requestId, stored.room, action);
    if (!room) return;

    const removedId =
      action.type === "remove-participant" ? action.participantId : null;
    const saved = this.#save(room, stored.revision, () => {
      if (removedId !== null) this.#store.deleteTokenHash(removedId);
    });

    if (removedId !== null) {
      // The removed browser keeps its socket, but as a guest (FR-34).
      for (const socket of this.ctx.getWebSockets()) {
        if (this.#participantOf(socket) === removedId) {
          this.#attach(socket, null);
          this.#send(socket, { type: "token-revoked" });
        }
      }
    }

    this.#broadcast(saved);
    this.#send(ws, { type: "ok", requestId });
  }

  /** Applies a command. On a rule violation, answers the error and returns `null`. */
  #apply(
    ws: WebSocket,
    requestId: string,
    room: Room,
    command: RoomCommand,
  ): Room | null {
    try {
      return applyCommand(room, command, new Date().toISOString());
    } catch (error) {
      if (!(error instanceof RoomRuleError)) throw error;
      this.#sendRuleError(ws, requestId, error.violation);
      return null;
    }
  }

  /**
   * Saves the changed room and the other writes of the change in one
   * transaction, and resets the retention alarm. If a write fails, none
   * of them stays.
   */
  #save(
    room: Room,
    previousRevision: number,
    otherWrites: () => void,
  ): StoredRoom {
    const stored: StoredRoom = { room, revision: previousRevision + 1 };
    this.ctx.storage.transactionSync(() => {
      otherWrites();
      this.#store.saveRoom(stored);
    });
    this.#resetAlarm();
    return stored;
  }

  /** Sends the saved room to every socket. */
  #broadcast(stored: StoredRoom): void {
    for (const socket of this.ctx.getWebSockets()) {
      this.#sendRoom(socket, stored);
    }
  }

  #resetAlarm(): void {
    void this.ctx.storage.setAlarm(Date.now() + ROOM_RETENTION_MS);
  }

  /** Sends the room as this socket may see it. */
  #sendRoom(ws: WebSocket, { room, revision }: StoredRoom): void {
    this.#send(ws, {
      type: "room",
      revision,
      room: viewRoomFor(room, this.#participantOf(ws)),
    });
  }

  #sendRuleError(
    ws: WebSocket,
    requestId: string,
    violation: RoomRuleViolation,
  ): void {
    this.#send(ws, { type: "error", requestId, violation });
  }

  /** Tells the socket that the room does not exist, then closes it. */
  #sendMissing(ws: WebSocket): void {
    this.#send(ws, { type: "missing" });
    try {
      ws.close(CLOSE_ROOM_MISSING, "Room not found");
    } catch {
      // The socket is closed already.
    }
  }

  #send(ws: WebSocket, message: ServerMessage): void {
    try {
      ws.send(JSON.stringify(message));
    } catch {
      // The socket is closing. Its close event cleans up.
    }
  }

  #attach(ws: WebSocket, participantId: ParticipantId | null): void {
    const attachment: SocketAttachment = { participantId };
    ws.serializeAttachment(attachment);
  }

  #participantOf(ws: WebSocket): ParticipantId | null {
    const attachment: unknown = ws.deserializeAttachment();
    return isRecord(attachment)
      ? parseParticipantId(attachment["participantId"])
      : null;
  }
}

/** The participant an action claims to come from. */
function actorOf(action: RoomAction): ParticipantId {
  return action.type === "vote" ? action.participantId : action.actorId;
}
