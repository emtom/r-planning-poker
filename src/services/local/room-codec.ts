/**
 * Serializes rooms for Web Storage and checks them on the way back.
 *
 * Stored data can be old, edited by hand or corrupt. `decodeRoom` returns
 * `null` for anything that is not a valid room of the current schema, so
 * the UI shows "room not found" instead of crashing.
 */
import type { Room } from "@/domain/room";
import { isRecord, parseRoom } from "@/domain/validation";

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
    return parseRoom(parsed["room"]);
  } catch {
    return null;
  }
}
