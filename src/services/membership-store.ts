/**
 * Remembers which participant this browser is in each room.
 *
 * The composition root picks the storage. The local adapter uses
 * `sessionStorage`, so every tab is a separate participant and you can
 * test a full team in one browser. A network adapter should use
 * `localStorage`, so people keep their seat after they close the tab.
 */
import type { ParticipantId, RoomId } from "@/domain/room";
import { readItem, removeItem, watchItem, writeItem } from "@/lib/safe-storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export interface MembershipStore {
  get(roomId: RoomId): ParticipantId | null;
  set(roomId: RoomId, participantId: ParticipantId): void;
  clear(roomId: RoomId): void;
  /**
   * Calls `listener` when another tab changes the membership of a room.
   * With `localStorage`, a join in one tab so reaches the other tabs.
   */
  watch(
    roomId: RoomId,
    listener: (participantId: ParticipantId | null) => void,
  ): () => void;
}

export function createMembershipStore(storage: Storage): MembershipStore {
  const key = (roomId: RoomId) => `${STORAGE_KEYS.membershipPrefix}${roomId}`;

  return {
    get: (roomId) => readItem(storage, key(roomId)) as ParticipantId | null,
    set: (roomId, participantId) => {
      writeItem(storage, key(roomId), participantId);
    },
    clear: (roomId) => {
      removeItem(storage, key(roomId));
    },
    watch: (roomId, listener) =>
      watchItem(storage, key(roomId), (value) => {
        listener(value as ParticipantId | null);
      }),
  };
}
