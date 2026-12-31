/**
 * Parsers for values that come from users or URLs.
 *
 * Each parser returns a typed value or `null`. Callers never cast raw
 * strings to domain types themselves.
 */
import { DECKS, isDeckType, type Card } from "@/domain/decks";
import type {
  Participant,
  ParticipantId,
  ParticipantRole,
  Room,
  RoomId,
  RoundState,
} from "@/domain/room";
import type { RoomView, VisibleVote } from "@/domain/room-view";

export const DISPLAY_NAME_MAX_LENGTH = 30;

const ROOM_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ROOM_ID_MAX_LENGTH = 64;

/** Accepts a bare room id ("sunny-otter-42") in any letter case. */
export function parseRoomId(input: string): RoomId | null {
  const candidate = input.trim().toLowerCase();
  if (candidate.length === 0 || candidate.length > ROOM_ID_MAX_LENGTH) {
    return null;
  }
  return ROOM_ID_PATTERN.test(candidate) ? (candidate as RoomId) : null;
}

/**
 * Accepts a bare room id or a full invite link
 * ("https://host/room/sunny-otter-42"), so people can paste either.
 */
export function parseRoomReference(input: string): RoomId | null {
  const trimmed = input.trim();
  const match = /\/room\/([^/?#]+)/.exec(trimmed);
  const candidate = match?.[1] ? decodeURIComponent(match[1]) : trimmed;
  return parseRoomId(candidate);
}

/** Trims and collapses whitespace. Returns `null` if empty or too long. */
export function parseDisplayName(input: string): string | null {
  const name = input.trim().replace(/\s+/g, " ");
  if (name.length === 0 || name.length > DISPLAY_NAME_MAX_LENGTH) return null;
  return name;
}

export function parseParticipantRole(value: unknown): ParticipantRole | null {
  return value === "voter" || value === "spectator" ? value : null;
}

/** A participant ID from untrusted data: a short, non-empty string. */
export function parseParticipantId(value: unknown): ParticipantId | null {
  return typeof value === "string" && value.length > 0 && value.length <= 64
    ? (value as ParticipantId)
    : null;
}

/**
 * Checks a full room from storage or the network. Returns `null` for
 * anything that is not a valid room (NFR-32, NFR-40).
 */
export function parseRoom(value: unknown): Room | null {
  return parseRoomShape(
    value,
    (vote, deck): vote is Card => isString(vote) && deck.includes(vote),
  );
}

/**
 * Checks a room view from the server. It is a room in which a vote can
 * also be `null` (voted, card hidden).
 */
export function parseRoomView(value: unknown): RoomView | null {
  return parseRoomShape(
    value,
    (vote, deck): vote is VisibleVote =>
      vote === null || (isString(vote) && deck.includes(vote)),
  );
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function parseParticipant(value: unknown): Participant | null {
  if (!isRecord(value)) return null;
  const id = parseParticipantId(value["id"]);
  const role = parseParticipantRole(value["role"]);
  const { name, joinedAt } = value;
  if (!id || !role || !isString(name) || !isString(joinedAt)) return null;
  return { id, name, role, joinedAt };
}

/** A room whose vote values have the type `V`. */
interface RoomShape<V> extends Omit<Room, "round"> {
  round: {
    state: RoundState;
    votes: Readonly<Partial<Record<ParticipantId, V>>>;
  };
}

/**
 * Shared check for `Room` and `RoomView`. `isVote` decides which vote
 * values the shape allows. The result is a fresh object with only the
 * known fields.
 */
function parseRoomShape<V>(
  value: unknown,
  isVote: (vote: unknown, deck: readonly Card[]) => vote is V,
): RoomShape<V> | null {
  if (!isRecord(value)) return null;

  const { id, deckType, hostId, participants, round, createdAt, updatedAt } =
    value;
  const roomId = isString(id) ? parseRoomId(id) : null;
  const host = parseParticipantId(hostId);

  if (
    roomId === null ||
    roomId !== id ||
    host === null ||
    !isDeckType(deckType) ||
    !isString(createdAt) ||
    !isString(updatedAt) ||
    !Array.isArray(participants) ||
    !isRecord(round)
  ) {
    return null;
  }

  const people = participants.map(parseParticipant);
  if (!people.every((person) => person !== null)) return null;

  const { state, votes } = round;
  if ((state !== "voting" && state !== "revealed") || !isRecord(votes)) {
    return null;
  }

  const deck = DECKS[deckType].cards;
  const checkedVotes: Partial<Record<ParticipantId, V>> = {};
  for (const [voterId, vote] of Object.entries(votes)) {
    const voter = people.find((person) => person.id === voterId);
    if (!voter || !isVote(vote, deck)) return null;
    checkedVotes[voter.id] = vote;
  }

  return {
    id: roomId,
    deckType,
    hostId: host,
    participants: people,
    round: { state, votes: checkedVotes },
    createdAt,
    updatedAt,
  };
}
