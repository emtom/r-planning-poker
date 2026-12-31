/**
 * Parsers for protocol data. Both sides treat what they receive as
 * untrusted (NFR-32). Each parser returns a typed value or `null`.
 */
import { isRoomRuleViolation, type RoomAction } from "@/domain/commands";
import { isDeckType } from "@/domain/decks";
import {
  isRecord,
  parseDisplayName,
  parseParticipantId,
  parseParticipantRole,
  parseRoomId,
  parseRoomView,
} from "@/domain/validation";
import {
  MAX_MESSAGE_LENGTH,
  PROTOCOL_ERROR_CODES,
  type ClientMessage,
  type CreateRoomBody,
  type CreateRoomResult,
  type ProtocolErrorCode,
  type ServerMessage,
} from "@/protocol/messages";

const REQUEST_ID_MAX_LENGTH = 64;
const TOKEN_MAX_LENGTH = 128;

/** Reads JSON text. Returns `undefined` for text that is not JSON. */
export function parseJson(raw: string): unknown {
  try {
    const value: unknown = JSON.parse(raw);
    return value;
  } catch {
    return undefined;
  }
}

export function parseCreateRoomBody(value: unknown): CreateRoomBody | null {
  if (!isRecord(value)) return null;
  const { hostName, hostRole, deckType } = value;
  const name = typeof hostName === "string" ? parseDisplayName(hostName) : null;
  const role = parseParticipantRole(hostRole);
  if (name === null || role === null || !isDeckType(deckType)) return null;
  return { hostName: name, hostRole: role, deckType };
}

export function parseCreateRoomResult(value: unknown): CreateRoomResult | null {
  if (!isRecord(value)) return null;
  const { roomId, participantId, token } = value;
  const id = typeof roomId === "string" ? parseRoomId(roomId) : null;
  const participant = parseParticipantId(participantId);
  const checkedToken = parseToken(token);
  if (id === null || participant === null || checkedToken === null) {
    return null;
  }
  return { roomId: id, participantId: participant, token: checkedToken };
}

/** Client messages are small. The parser refuses long text (4 KB). */
export function parseClientMessage(raw: string): ClientMessage | null {
  if (raw.length > MAX_MESSAGE_LENGTH) return null;
  const value = parseJson(raw);
  if (!isRecord(value)) return null;

  switch (value["type"]) {
    case "hello": {
      const { token } = value;
      if (token === null) return { type: "hello", token: null };
      const checkedToken = parseToken(token);
      return checkedToken === null
        ? null
        : { type: "hello", token: checkedToken };
    }
    case "join": {
      const requestId = parseRequestId(value["requestId"]);
      const { name, role } = value;
      const checkedName =
        typeof name === "string" ? parseDisplayName(name) : null;
      const checkedRole = parseParticipantRole(role);
      if (requestId === null || checkedName === null || checkedRole === null) {
        return null;
      }
      return { type: "join", requestId, name: checkedName, role: checkedRole };
    }
    case "command": {
      const requestId = parseRequestId(value["requestId"]);
      const action = parseRoomAction(value["action"]);
      if (requestId === null || action === null) return null;
      return { type: "command", requestId, action };
    }
    default:
      return null;
  }
}

/**
 * The request ID of a message that the server could not parse, if the
 * message has one. The server uses it to answer `bad-request`.
 */
export function readRequestId(raw: string): string | null {
  if (raw.length > MAX_MESSAGE_LENGTH) return null;
  const value = parseJson(raw);
  return isRecord(value) ? parseRequestId(value["requestId"]) : null;
}

export function parseServerMessage(raw: string): ServerMessage | null {
  const value = parseJson(raw);
  if (!isRecord(value)) return null;

  switch (value["type"]) {
    case "room": {
      const { revision } = value;
      const room = parseRoomView(value["room"]);
      if (
        typeof revision !== "number" ||
        !Number.isSafeInteger(revision) ||
        room === null
      ) {
        return null;
      }
      return { type: "room", revision, room };
    }
    case "missing":
      return { type: "missing" };
    case "token-revoked":
      return { type: "token-revoked" };
    case "joined": {
      const requestId = parseRequestId(value["requestId"]);
      const participantId = parseParticipantId(value["participantId"]);
      const token = parseToken(value["token"]);
      if (requestId === null || participantId === null || token === null) {
        return null;
      }
      return { type: "joined", requestId, participantId, token };
    }
    case "ok": {
      const requestId = parseRequestId(value["requestId"]);
      return requestId === null ? null : { type: "ok", requestId };
    }
    case "error": {
      const { violation, code } = value;
      const requestId = parseRequestId(value["requestId"]);
      if (isRoomRuleViolation(violation)) {
        return { type: "error", requestId, violation };
      }
      if (isProtocolErrorCode(code)) {
        return { type: "error", requestId, code };
      }
      return null;
    }
    default:
      return null;
  }
}

function isProtocolErrorCode(value: unknown): value is ProtocolErrorCode {
  return PROTOCOL_ERROR_CODES.some((code) => code === value);
}

function parseRoomAction(value: unknown): RoomAction | null {
  if (!isRecord(value)) return null;
  const type = value["type"];

  switch (type) {
    case "vote": {
      const participantId = parseParticipantId(value["participantId"]);
      const { card } = value;
      if (participantId === null) return null;
      if (card !== null && typeof card !== "string") return null;
      return { type, participantId, card };
    }
    case "reveal":
    case "start-new-round": {
      const actorId = parseParticipantId(value["actorId"]);
      return actorId === null ? null : { type, actorId };
    }
    case "remove-participant": {
      const actorId = parseParticipantId(value["actorId"]);
      const participantId = parseParticipantId(value["participantId"]);
      if (actorId === null || participantId === null) return null;
      return { type, actorId, participantId };
    }
    default:
      return null;
  }
}

function parseRequestId(value: unknown): string | null {
  return typeof value === "string" &&
    value.length > 0 &&
    value.length <= REQUEST_ID_MAX_LENGTH
    ? value
    : null;
}

function parseToken(value: unknown): string | null {
  return typeof value === "string" &&
    value.length > 0 &&
    value.length <= TOKEN_MAX_LENGTH
    ? value
    : null;
}
