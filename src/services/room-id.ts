/**
 * Human-friendly room ids, for example "sunny-otter-427".
 *
 * Ids are easy to read aloud and type, but they are not secrets: anyone
 * with the link can join. Values come from `crypto.getRandomValues`.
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

function randomInt(maxExclusive: number): number {
  const [value = 0] = crypto.getRandomValues(new Uint32Array(1));
  return value % maxExclusive;
}

function pick<T>(items: readonly [T, ...T[]]): T {
  return items[randomInt(items.length)] ?? items[0];
}

export function generateRoomId(): RoomId {
  const suffix = 100 + randomInt(900);
  return `${pick(ADJECTIVES)}-${pick(ANIMALS)}-${suffix}` as RoomId;
}
