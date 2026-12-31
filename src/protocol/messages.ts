/**
 * The wire protocol between the browser and the Worker.
 *
 * The Worker and the remote adapter share these types. Each side checks
 * what it receives with the parsers in `parse.ts`. See the protocol in
 * docs/architecture/server-adapter-plan.md.
 */
import type { RoomAction, RoomRuleViolation } from "@/domain/commands";
import type { DeckType } from "@/domain/decks";
import type { ParticipantId, ParticipantRole, RoomId } from "@/domain/room";
import type { RoomView } from "@/domain/room-view";

/**
 * The server refuses client messages and request bodies that are longer.
 * Server messages (room snapshots) can be longer.
 */
export const MAX_MESSAGE_LENGTH = 4096;

/** Keep-alive text. The runtime answers it without waking the room. */
export const PING = "ping";
export const PONG = "pong";

/** Close code when the room does not exist (4000–4999 is for apps). */
export const CLOSE_ROOM_MISSING = 4404;

export const API_PATHS = {
  health: "/api/health",
  rooms: "/api/rooms",
  socket: (roomId: RoomId) =>
    `/api/rooms/${encodeURIComponent(roomId)}/socket`,
} as const;

/* HTTP */

/** Body of `POST /api/rooms`. */
export interface CreateRoomBody {
  hostName: string;
  hostRole: ParticipantRole;
  deckType: DeckType;
}

/** Answer of `POST /api/rooms` (status 201). */
export interface CreateRoomResult {
  roomId: RoomId;
  participantId: ParticipantId;
  token: string;
}

/* Socket: client to server */

export interface HelloMessage {
  type: "hello";
  /** The participant token for this room, or `null` for a guest. */
  token: string | null;
}

export interface JoinMessage {
  type: "join";
  requestId: string;
  name: string;
  role: ParticipantRole;
}

export interface CommandMessage {
  type: "command";
  requestId: string;
  action: RoomAction;
}

export type ClientMessage = HelloMessage | JoinMessage | CommandMessage;

/* Socket: server to client */

export interface RoomMessage {
  type: "room";
  /** Increases by 1 with each change of the room. */
  revision: number;
  room: RoomView;
}

export interface MissingMessage {
  type: "missing";
}

/**
 * The token that this socket sent in `hello` (or got in `joined`) is not
 * valid, or no longer valid (the host removed the participant). The
 * client forgets it. The socket stays open as a guest.
 */
export interface TokenRevokedMessage {
  type: "token-revoked";
}

export interface JoinedMessage {
  type: "joined";
  requestId: string;
  participantId: ParticipantId;
  token: string;
}

export interface OkMessage {
  type: "ok";
  requestId: string;
}

export interface RuleErrorMessage {
  type: "error";
  requestId: string | null;
  violation: RoomRuleViolation;
}

/**
 * Errors that are not room rules.
 * - `bad-request`: the message was not valid.
 * - `rate-limited`: too many joins in a short time. Try again later.
 * - `server-error`: the server failed. The room did not change.
 */
export const PROTOCOL_ERROR_CODES = [
  "bad-request",
  "rate-limited",
  "server-error",
] as const;

export type ProtocolErrorCode = (typeof PROTOCOL_ERROR_CODES)[number];

export interface ProtocolErrorMessage {
  type: "error";
  /** `null` when the server could not read the request ID. */
  requestId: string | null;
  code: ProtocolErrorCode;
}

export type ErrorMessage = RuleErrorMessage | ProtocolErrorMessage;

/** A message that answers one request. */
export type ReplyMessage = JoinedMessage | OkMessage | ErrorMessage;

export type ServerMessage =
  | RoomMessage
  | MissingMessage
  | TokenRevokedMessage
  | ReplyMessage;
