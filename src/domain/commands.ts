/**
 * Room commands and the rules that apply them.
 *
 * `applyCommand` is a pure reducer: (room, command) -> next room. Every
 * room service, local or remote, must use it, so the rules live in one
 * place. A rule violation throws a `RoomRuleError` and leaves the room
 * unchanged.
 */
import { DECKS, type Card, type DeckType } from "@/domain/decks";
import {
  findParticipant,
  isHost,
  MAX_PARTICIPANTS,
  type Participant,
  type ParticipantId,
  type Room,
  type RoomId,
  type Timestamp,
} from "@/domain/room";

export type RoomCommand =
  | { type: "join"; participant: Participant }
  | { type: "vote"; participantId: ParticipantId; card: Card | null }
  | { type: "reveal"; actorId: ParticipantId }
  | { type: "start-new-round"; actorId: ParticipantId }
  | {
      type: "remove-participant";
      actorId: ParticipantId;
      participantId: ParticipantId;
    };

/** Commands a participant can send. Joining has its own flow. */
export type RoomAction = Exclude<RoomCommand, { type: "join" }>;

export const ROOM_RULE_VIOLATIONS = [
  "already-joined",
  "room-full",
  "not-a-participant",
  "not-a-voter",
  "not-host",
  "round-revealed",
  "round-not-revealed",
  "no-votes",
  "unknown-card",
  "cannot-remove-host",
] as const;

export type RoomRuleViolation = (typeof ROOM_RULE_VIOLATIONS)[number];

export function isRoomRuleViolation(
  value: unknown,
): value is RoomRuleViolation {
  return ROOM_RULE_VIOLATIONS.some((violation) => violation === value);
}

export class RoomRuleError extends Error {
  readonly violation: RoomRuleViolation;

  constructor(violation: RoomRuleViolation) {
    super(`Room rule violated: ${violation}`);
    this.name = "RoomRuleError";
    this.violation = violation;
  }
}

export interface NewRoom {
  id: RoomId;
  deckType: DeckType;
  host: Participant;
  now: Timestamp;
}

/** Builds a fresh room with the host as its first participant. */
export function createRoom({ id, deckType, host, now }: NewRoom): Room {
  return {
    id,
    deckType,
    hostId: host.id,
    participants: [host],
    round: { state: "voting", votes: {} },
    createdAt: now,
    updatedAt: now,
  };
}

export function applyCommand(
  room: Room,
  command: RoomCommand,
  now: Timestamp,
): Room {
  const next = reduce(room, command);
  return { ...next, updatedAt: now };
}

function reduce(room: Room, command: RoomCommand): Room {
  switch (command.type) {
    case "join":
      return join(room, command.participant);
    case "vote":
      return vote(room, command.participantId, command.card);
    case "reveal":
      return reveal(room, command.actorId);
    case "start-new-round":
      return startNewRound(room, command.actorId);
    case "remove-participant":
      return removeParticipant(room, command.actorId, command.participantId);
  }
}

function join(room: Room, participant: Participant): Room {
  if (findParticipant(room, participant.id)) {
    throw new RoomRuleError("already-joined");
  }
  if (room.participants.length >= MAX_PARTICIPANTS) {
    throw new RoomRuleError("room-full");
  }
  return { ...room, participants: [...room.participants, participant] };
}

function vote(
  room: Room,
  participantId: ParticipantId,
  card: Card | null,
): Room {
  const participant = requireParticipant(room, participantId);
  if (participant.role !== "voter") throw new RoomRuleError("not-a-voter");
  if (room.round.state === "revealed") {
    throw new RoomRuleError("round-revealed");
  }
  if (card !== null && !DECKS[room.deckType].cards.includes(card)) {
    throw new RoomRuleError("unknown-card");
  }

  const votes = withoutKey(room.round.votes, participantId);
  if (card !== null) votes[participantId] = card;
  return { ...room, round: { ...room.round, votes } };
}

function reveal(room: Room, actorId: ParticipantId): Room {
  requireHost(room, actorId);
  if (room.round.state === "revealed") {
    throw new RoomRuleError("round-revealed");
  }
  if (Object.keys(room.round.votes).length === 0) {
    throw new RoomRuleError("no-votes");
  }
  return { ...room, round: { ...room.round, state: "revealed" } };
}

function startNewRound(room: Room, actorId: ParticipantId): Room {
  requireHost(room, actorId);
  if (room.round.state !== "revealed") {
    throw new RoomRuleError("round-not-revealed");
  }
  return { ...room, round: { state: "voting", votes: {} } };
}

function removeParticipant(
  room: Room,
  actorId: ParticipantId,
  participantId: ParticipantId,
): Room {
  requireHost(room, actorId);
  requireParticipant(room, participantId);
  if (isHost(room, participantId)) {
    throw new RoomRuleError("cannot-remove-host");
  }
  return {
    ...room,
    participants: room.participants.filter(({ id }) => id !== participantId),
    round: {
      ...room.round,
      votes: withoutKey(room.round.votes, participantId),
    },
  };
}

function requireParticipant(
  room: Room,
  participantId: ParticipantId,
): Participant {
  const participant = findParticipant(room, participantId);
  if (!participant) throw new RoomRuleError("not-a-participant");
  return participant;
}

function requireHost(room: Room, actorId: ParticipantId): void {
  requireParticipant(room, actorId);
  if (!isHost(room, actorId)) throw new RoomRuleError("not-host");
}

function withoutKey<K extends string, V>(
  record: Readonly<Partial<Record<K, V>>>,
  key: K,
): Partial<Record<K, V>> {
  const copy: Partial<Record<K, V>> = { ...record };
  // A computed-key delete on a local copy keeps the input immutable.
  // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
  delete copy[key];
  return copy;
}
