/**
 * Human-friendly room ids, for example "sunny-otter-k7m2q9".
 *
 * Ids are easy to read aloud and type, but they are not secrets: anyone
 * with the link can join. Values come from `crypto.getRandomValues`.
 *
 * The server keeps the rooms of all users. So the id space must be too
 * large to try every id, and large enough that new ids rarely collide:
 * 16 × 16 × 31^6 ≈ 2.3 × 10^11 ids.
 */
import type { RoomId } from "@/domain/room";

const ADJECTIVES = [
  "sunny",
  "brave",
  "calm",
  "clever",
  "eager",
  "gentle",
  "lucky",
  "mellow",
  "nimble",
  "swift",
  "bold",
  "cosy",
  "jolly",
  "quiet",
  "witty",
  "zesty",
] as const;

const ANIMALS = [
  "otter",
  "falcon",
  "lynx",
  "panda",
  "heron",
  "marmot",
  "badger",
  "ibis",
  "koala",
  "wombat",
  "beaver",
  "gecko",
  "puffin",
  "quokka",
  "tapir",
  "walrus",
] as const;

/** Letters and digits without the look-alikes 0, 1, i, l and o. */
const SUFFIX_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
const SUFFIX_LENGTH = 6;

function randomInt(maxExclusive: number): number {
  const [value = 0] = crypto.getRandomValues(new Uint32Array(1));
  return value % maxExclusive;
}

function pick<T>(items: readonly [T, ...T[]]): T {
  return items[randomInt(items.length)] ?? items[0];
}

function randomSuffix(): string {
  let suffix = "";
  for (let index = 0; index < SUFFIX_LENGTH; index += 1) {
    suffix += SUFFIX_ALPHABET.charAt(randomInt(SUFFIX_ALPHABET.length));
  }
  return suffix;
}

export function generateRoomId(): RoomId {
  return `${pick(ADJECTIVES)}-${pick(ANIMALS)}-${randomSuffix()}` as RoomId;
}
