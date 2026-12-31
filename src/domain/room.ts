/**
 * Core domain model for Planning Poker.
 *
 * These types describe the estimation flow. They are transport-agnostic:
 * no UI, storage or network concerns live here.
 */
import type { Brand } from "@/domain/brand";
import type { Card, DeckType } from "@/domain/decks";

/** A room's public, shareable identifier, for example "sunny-otter-42". */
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

export function findParticipant(
  room: Room,
  participantId: ParticipantId,
): Participant | undefined {
  return room.participants.find(({ id }) => id === participantId);
}

export function isHost(room: Room, participantId: ParticipantId): boolean {
  return room.hostId === participantId;
}

export function votersOf(room: Room): Participant[] {
  return room.participants.filter(({ role }) => role === "voter");
}

export function spectatorsOf(room: Room): Participant[] {
  return room.participants.filter(({ role }) => role === "spectator");
}
