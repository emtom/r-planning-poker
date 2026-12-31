/**
 * Room service port.
 *
 * The UI depends on this interface only. Adapters implement it: the local
 * browser adapter and the remote adapter for the Cloudflare server. See
 * docs/architecture/decisions/0002-frontend-first-behind-a-room-service-port.md.
 */
import type { RoomAction } from "@/domain/commands";
import type { DeckType } from "@/domain/decks";
import type { ParticipantId, ParticipantRole, RoomId } from "@/domain/room";
import type { RoomView } from "@/domain/room-view";

export type { RoomAction } from "@/domain/commands";

export interface CreateRoomRequest {
  hostName: string;
  hostRole: ParticipantRole;
  deckType: DeckType;
}

export interface JoinRoomRequest {
  roomId: RoomId;
  name: string;
  role: ParticipantRole;
}

export interface RoomMembership {
  roomId: RoomId;
  participantId: ParticipantId;
}

/**
 * Receives the latest room as this browser may see it, or `null` when the
 * room does not exist. Before the reveal, the cards of others can be
 * hidden (`null` votes).
 */
export type RoomListener = (room: RoomView | null) => void;

/**
 * The state of the link to the room.
 * - `connecting`: the first connection is not ready yet.
 * - `open`: changes arrive live.
 * - `reconnecting`: the link was lost. The adapter tries again.
 */
export type ConnectionStatus = "connecting" | "open" | "reconnecting";

export type ConnectionListener = (status: ConnectionStatus) => void;

export type Unsubscribe = () => void;

export interface RoomService {
  /** Creates a room and joins it as host. */
  createRoom(request: CreateRoomRequest): Promise<RoomMembership>;

  /**
   * Adds a new participant to an existing room. Call it while subscribed
   * to the room. Subscribers get the new room before the promise resolves.
   * Rejects with `RoomRuleError`, `RoomNotFoundError`,
   * `RoomConnectionError` or `RoomBusyError`.
   */
  joinRoom(request: JoinRoomRequest): Promise<RoomMembership>;

  /**
   * Applies an action to a room. Subscribers get the new room before the
   * promise resolves. Rejects with `RoomRuleError`, `RoomNotFoundError`
   * or `RoomConnectionError`.
   */
  execute(roomId: RoomId, action: RoomAction): Promise<void>;

  /**
   * Calls `listener` with the current room as soon as it is known, then
   * after every change, until the returned function is called.
   */
  subscribe(roomId: RoomId, listener: RoomListener): Unsubscribe;

  /**
   * Calls `listener` with the connection status of a room, then after
   * every change, until the returned function is called.
   */
  watchConnection(roomId: RoomId, listener: ConnectionListener): Unsubscribe;
}

export class RoomNotFoundError extends Error {
  readonly roomId: RoomId;

  constructor(roomId: RoomId) {
    super(`Room not found: ${roomId}`);
    this.name = "RoomNotFoundError";
    this.roomId = roomId;
  }
}

/** The adapter could not reach the server, or lost the connection. */
export class RoomConnectionError extends Error {
  readonly roomId: RoomId | null;

  constructor(roomId: RoomId | null) {
    super(
      roomId ? `No connection to room: ${roomId}` : "No connection to server",
    );
    this.name = "RoomConnectionError";
    this.roomId = roomId;
  }
}

/** The server refused the request for now. Try again in a minute. */
export class RoomBusyError extends Error {
  readonly roomId: RoomId;

  constructor(roomId: RoomId) {
    super(`Room is busy: ${roomId}`);
    this.name = "RoomBusyError";
    this.roomId = roomId;
  }
}
