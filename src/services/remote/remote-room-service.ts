/**
 * Remote room service adapter.
 *
 * Talks to the Worker on the same origin: `POST /api/rooms` to create a
 * room, and one WebSocket for each room for everything else. It knows
 * nothing about Cloudflare. It uses only `fetch`, `WebSocket` and the
 * protocol in `src/protocol`. See docs/architecture/server-adapter-plan.md.
 */
import { RoomRuleError } from "@/domain/commands";
import type { RoomId } from "@/domain/room";
import {
  API_PATHS,
  type CreateRoomBody,
  type ReplyMessage,
} from "@/protocol/messages";
import { parseCreateRoomResult } from "@/protocol/parse";
import { RoomConnection } from "@/services/remote/room-connection";
import type { TokenStore } from "@/services/remote/token-store";
import {
  RoomBusyError,
  RoomConnectionError,
  type ConnectionListener,
  type CreateRoomRequest,
  type JoinRoomRequest,
  type RoomAction,
  type RoomListener,
  type RoomMembership,
  type RoomService,
  type Unsubscribe,
} from "@/services/room-service";

export interface RemoteRoomServiceOptions {
  /** The origin of the server, for example `https://example.com`. */
  origin: string;
  tokens: TokenStore;
}

export class RemoteRoomService implements RoomService {
  readonly #origin: string;
  readonly #tokens: TokenStore;
  readonly #connections = new Map<RoomId, RoomConnection>();

  constructor({ origin, tokens }: RemoteRoomServiceOptions) {
    this.#origin = origin;
    this.#tokens = tokens;
  }

  async createRoom(request: CreateRoomRequest): Promise<RoomMembership> {
    const body: CreateRoomBody = {
      hostName: request.hostName,
      hostRole: request.hostRole,
      deckType: request.deckType,
    };

    let response: Response;
    try {
      response = await fetch(new URL(API_PATHS.rooms, this.#origin), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      throw new RoomConnectionError(null);
    }
    if (!response.ok) {
      throw new Error(`Room creation failed with HTTP ${response.status}.`);
    }

    const json: unknown = await response.json();
    const result = parseCreateRoomResult(json);
    if (!result) {
      throw new Error("The server sent an answer that is not valid.");
    }

    this.#tokens.set(result.roomId, result.token);
    return { roomId: result.roomId, participantId: result.participantId };
  }

  async joinRoom({
    roomId,
    name,
    role,
  }: JoinRoomRequest): Promise<RoomMembership> {
    const reply = await this.#openConnection(roomId).request((requestId) => ({
      type: "join",
      requestId,
      name,
      role,
    }));
    if (reply.type !== "joined") throw replyError(roomId, reply);

    this.#tokens.set(roomId, reply.token);
    return { roomId, participantId: reply.participantId };
  }

  async execute(roomId: RoomId, action: RoomAction): Promise<void> {
    const reply = await this.#openConnection(roomId).request((requestId) => ({
      type: "command",
      requestId,
      action,
    }));
    if (reply.type !== "ok") throw replyError(roomId, reply);
  }

  subscribe(roomId: RoomId, listener: RoomListener): Unsubscribe {
    return this.#connectionFor(roomId).addRoomListener(listener);
  }

  watchConnection(roomId: RoomId, listener: ConnectionListener): Unsubscribe {
    return this.#connectionFor(roomId).addStatusListener(listener);
  }

  /** The connection of a subscribed room. Requests need one. */
  #openConnection(roomId: RoomId): RoomConnection {
    const connection = this.#connections.get(roomId);
    if (!connection) throw new RoomConnectionError(roomId);
    return connection;
  }

  #connectionFor(roomId: RoomId): RoomConnection {
    const existing = this.#connections.get(roomId);
    if (existing) return existing;

    const connection: RoomConnection = new RoomConnection({
      roomId,
      url: this.#socketUrl(roomId),
      getToken: () => this.#tokens.get(roomId),
      watchToken: (listener) => this.#tokens.watch(roomId, listener),
      onTokenRevoked: (token) => {
        // Another tab can have stored a newer token in the meantime.
        if (this.#tokens.get(roomId) === token) this.#tokens.clear(roomId);
      },
      onMissing: () => {
        this.#tokens.clear(roomId);
      },
      onIdle: () => {
        if (this.#connections.get(roomId) === connection) {
          this.#connections.delete(roomId);
        }
      },
    });
    this.#connections.set(roomId, connection);
    return connection;
  }

  #socketUrl(roomId: RoomId): string {
    const url = new URL(API_PATHS.socket(roomId), this.#origin);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    return url.toString();
  }
}

/** Turns a reply that is not the expected success into an error. */
function replyError(roomId: RoomId, reply: ReplyMessage): Error {
  if (reply.type !== "error") {
    return new Error(`The server sent an unexpected answer (${reply.type}).`);
  }
  if ("violation" in reply) return new RoomRuleError(reply.violation);
  if (reply.code === "rate-limited") return new RoomBusyError(roomId);
  return new Error(`The server refused the request (${reply.code}).`);
}
