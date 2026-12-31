/**
 * Serializes rooms for Web Storage and checks them on the way back.
 *
 * Stored data can be old, edited by hand or corrupt. `decodeRoom` returns
 * `null` for anything that is not a valid room of the current schema, so
 * the UI shows "room not found" instead of crashing.
 */
import { DECKS, isDeckType } from "@/domain/decks";
import type { Participant, Room } from "@/domain/room";

/** Increase when the stored shape changes, and add a migration. */
const SCHEMA_VERSION = 1;

interface StoredRoom {
  schemaVersion: number;
  room: Room;
}

export function encodeRoom(room: Room): string {
  const stored: StoredRoom = { schemaVersion: SCHEMA_VERSION, room };
  return JSON.stringify(stored);
}

export function decodeRoom(raw: string | null): Room | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed["schemaVersion"] !== SCHEMA_VERSION) {
      return null;
    }
    return isRoom(parsed["room"]) ? parsed["room"] : null;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isParticipant(value: unknown): value is Participant {
  return (
    isRecord(value) &&
    isString(value["id"]) &&
    isString(value["name"]) &&
    (value["role"] === "voter" || value["role"] === "spectator") &&
    isString(value["joinedAt"])
  );
}

function isRoom(value: unknown): value is Room {
  if (!isRecord(value)) return false;

  const { id, deckType, hostId, participants, round, createdAt, updatedAt } =
    value;

  if (
    !isString(id) ||
    !isDeckType(deckType) ||
    !isString(hostId) ||
    !isString(createdAt) ||
    !isString(updatedAt) ||
    !Array.isArray(participants) ||
    !participants.every(isParticipant) ||
    !isRecord(round)
  ) {
    return false;
  }

  const { state, votes } = round;
  const deck = DECKS[deckType].cards;

  return (
    (state === "voting" || state === "revealed") &&
    isRecord(votes) &&
    Object.values(votes).every((card) => isString(card) && deck.includes(card))
  );
}
