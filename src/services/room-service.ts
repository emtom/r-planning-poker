/**
 * Room service port.
 *
 * The UI depends on this interface only. Adapters (the local browser
 * adapter today, a network adapter later) implement it. See
 * docs/architecture/decisions/0002-frontend-first-behind-a-room-service-port.md.
 */
import type { RoomCommand } from "@/domain/commands";
import type { DeckType } from "@/domain/decks";
import type {
  ParticipantId,
  ParticipantRole,
  Room,
  RoomId,
} from "@/domain/room";

/** Commands a participant can send. Joining has its own method. */
export type RoomAction = Exclude<RoomCommand, { type: "join" }>;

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

/** Receives the latest room, or `null` when the room does not exist. */
export type RoomListener = (room: Room | null) => void;

export type Unsubscribe = () => void;

export interface RoomService {
  /** Creates a room and joins it as host. */
  createRoom(request: CreateRoomRequest): Promise<RoomMembership>;

  /** Adds a new participant to an existing room. */
  joinRoom(request: JoinRoomRequest): Promise<RoomMembership>;

  /**
   * Applies an action to a room.
   * Rejects with `RoomRuleError` or `RoomNotFoundError`.
   */
  execute(roomId: RoomId, action: RoomAction): Promise<void>;

  /**
   * Calls `listener` with the current room as soon as it is known, then
   * after every change, until the returned function is called.
   */
  subscribe(roomId: RoomId, listener: RoomListener): Unsubscribe;
}

export class RoomNotFoundError extends Error {
  readonly roomId: RoomId;

  constructor(roomId: RoomId) {
    super(`Room not found: ${roomId}`);
    this.name = "RoomNotFoundError";
    this.roomId = roomId;
  }
}
