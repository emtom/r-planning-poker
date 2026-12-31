/**
 * Keeps the participant token for each room in Web Storage.
 *
 * The token proves to the server which participant this browser is. It
 * is a secret: the app sends it only in the `hello` socket message, never
 * in a URL.
 */
import type { RoomId } from "@/domain/room";
import { readItem, removeItem, watchItem, writeItem } from "@/lib/safe-storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export interface TokenStore {
  get(roomId: RoomId): string | null;
  set(roomId: RoomId, token: string): void;
  clear(roomId: RoomId): void;
  /** Calls `listener` when another tab changes the token of a room. */
  watch(roomId: RoomId, listener: () => void): () => void;
}

export function createTokenStore(storage: Storage): TokenStore {
  const key = (roomId: RoomId) => `${STORAGE_KEYS.tokenPrefix}${roomId}`;

  return {
    get: (roomId) => readItem(storage, key(roomId)),
    set: (roomId, token) => {
      writeItem(storage, key(roomId), token);
    },
    clear: (roomId) => {
      removeItem(storage, key(roomId));
    },
    watch: (roomId, listener) =>
      watchItem(storage, key(roomId), () => {
        listener();
      }),
  };
}
