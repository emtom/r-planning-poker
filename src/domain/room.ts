/**
 * Core domain model for Planning Poker.
 *
 * These types describe the estimation flow. They are transport-agnostic:
 * no UI, storage or network concerns live here.
 */
import type { Brand } from "@/domain/brand";
import type { Card, DeckType } from "@/domain/decks";

/** A room's public, shareable identifier, for example "sunny-otter-k7m2q9". */
export type RoomId = Brand<string, "RoomId">;

/** A participant's private identifier inside one room. */
export type ParticipantId = Brand<string, "ParticipantId">;

/** ISO 8601 timestamp. */
export type Timestamp = string;

/** Voters pick cards. Spectators only watch. */
export type ParticipantRole = "voter" | "spectator";

/** A person who has joined a room. */
export interface Participant {
  id: ParticipantId;
  name: string;
  role: ParticipantRole;
  joinedAt: Timestamp;
}

/** Where a round is in its lifecycle. */
export type RoundState = "voting" | "revealed";

/** A single estimation round. */
export interface Round {
  state: RoundState;
  /** Votes keyed by participant id. A key exists only if that person voted. */
  votes: Readonly<Partial<Record<ParticipantId, Card>>>;
}

/** A planning poker room. */
export interface Room {
  id: RoomId;
  deckType: DeckType;
  /** The participant who created the room and controls the round. */
  hostId: ParticipantId;
  participants: readonly Participant[];
  round: Round;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** The most participants (voters and spectators) a room can have. */
export const MAX_PARTICIPANTS = 30;

/*
 * The helpers below take only the fields they read. So they also work on
 * a `RoomView` (see room-view.ts), which has the same people.
 */

type RoomPeople = Pick<Room, "participants">;

export function findParticipant(
  room: RoomPeople,
  participantId: ParticipantId,
): Participant | undefined {
  return room.participants.find(({ id }) => id === participantId);
}

export function isHost(
  room: Pick<Room, "hostId">,
  participantId: ParticipantId,
): boolean {
  return room.hostId === participantId;
}

export function votersOf(room: RoomPeople): Participant[] {
  return room.participants.filter(({ role }) => role === "voter");
}

export function spectatorsOf(room: RoomPeople): Participant[] {
  return room.participants.filter(({ role }) => role === "spectator");
}
