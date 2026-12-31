/**
 * Parsers for values that come from users or URLs.
 *
 * Each parser returns a typed value or `null`. Callers never cast raw
 * strings to domain types themselves.
 */
import type { RoomId } from "@/domain/room";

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
