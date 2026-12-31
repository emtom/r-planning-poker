/**
 * Local room service adapter.
 *
 * Stores rooms in `localStorage`, so they persist across reloads. Other
 * tabs of the same browser get changes through the `storage` event. The
 * Web Locks API makes each read-change-write step atomic across tabs.
 *
 * This adapter does not sync between devices. A network adapter that
 * implements the same `RoomService` port will do that.
 * See docs/architecture/decisions/0003-local-adapter-uses-web-storage.md.
 */
import { applyCommand, createRoom } from "@/domain/commands";
import type { Participant, ParticipantId, Room, RoomId } from "@/domain/room";
import { generateRoomId } from "@/domain/room-id";
import { readItem, writeItem } from "@/lib/safe-storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { decodeRoom, encodeRoom } from "@/services/local/room-codec";
import {
  RoomNotFoundError,
  type ConnectionListener,
  type CreateRoomRequest,
  type JoinRoomRequest,
  type RoomAction,
  type RoomListener,
  type RoomMembership,
  type RoomService,
  type Unsubscribe,
} from "@/services/room-service";

/** Stops `createRoom` from looping forever if ids keep colliding. */
const MAX_ID_ATTEMPTS = 20;

export interface LocalRoomServiceOptions {
  storage: Storage;
  /** Source of timestamps. Injected so tests can control time. */
  now?: () => Date;
}

export class LocalRoomService implements RoomService {
  readonly #storage: Storage;
  readonly #now: () => Date;
  readonly #listeners = new Map<RoomId, Set<RoomListener>>();

  constructor({ storage, now = () => new Date() }: LocalRoomServiceOptions) {
    this.#storage = storage;
    this.#now = now;
  }

  async createRoom(request: CreateRoomRequest): Promise<RoomMembership> {
    const roomId = this.#unusedRoomId();
    const host = this.#newParticipant(request.hostName, request.hostRole);

    await this.#withLock(roomId, () => {
      const room = createRoom({
        id: roomId,
        deckType: request.deckType,
        host,
        now: this.#timestamp(),
      });
      this.#save(room);
    });

    return { roomId, participantId: host.id };
  }

  async joinRoom({
    roomId,
    name,
    role,
  }: JoinRoomRequest): Promise<RoomMembership> {
    const participant = this.#newParticipant(name, role);
    await this.#update(roomId, (room) =>
      applyCommand(room, { type: "join", participant }, this.#timestamp()),
    );
    return { roomId, participantId: participant.id };
  }

  async execute(roomId: RoomId, action: RoomAction): Promise<void> {
    await this.#update(roomId, (room) =>
      applyCommand(room, action, this.#timestamp()),
    );
  }

  subscribe(roomId: RoomId, listener: RoomListener): Unsubscribe {
    const listeners = this.#listeners.get(roomId) ?? new Set<RoomListener>();
    listeners.add(listener);
    this.#listeners.set(roomId, listeners);

    if (this.#listeners.size === 1 && listeners.size === 1) {
      window.addEventListener("storage", this.#handleStorageEvent);
    }

    // Deliver the current state asynchronously, as a network adapter would.
    queueMicrotask(() => {
      if (listeners.has(listener)) listener(this.#load(roomId));
    });

    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) this.#listeners.delete(roomId);
      if (this.#listeners.size === 0) {
        window.removeEventListener("storage", this.#handleStorageEvent);
      }
    };
  }

  /** Local storage is always there, so the status is always `open`. */
  watchConnection(_roomId: RoomId, listener: ConnectionListener): Unsubscribe {
    let active = true;
    queueMicrotask(() => {
      if (active) listener("open");
    });
    return () => {
      active = false;
    };
  }

  /** Changes made in other tabs arrive here. */
  #handleStorageEvent = (event: StorageEvent): void => {
    if (event.storageArea !== this.#storage) return;
    if (!event.key?.startsWith(STORAGE_KEYS.roomPrefix)) return;

    const roomId = event.key.slice(STORAGE_KEYS.roomPrefix.length) as RoomId;
    this.#notify(roomId, decodeRoom(event.newValue));
  };

  async #update(roomId: RoomId, change: (room: Room) => Room): Promise<void> {
    await this.#withLock(roomId, () => {
      const room = this.#load(roomId);
      if (!room) throw new RoomNotFoundError(roomId);
      this.#save(change(room));
    });
  }

  /**
   * Runs `task` while holding a cross-tab lock for the room. Falls back to
   * running it directly where the Web Locks API is not available.
   */
  async #withLock(roomId: RoomId, task: () => void): Promise<void> {
    if (!("locks" in navigator)) {
      task();
      return;
    }
    await navigator.locks.request(`${STORAGE_KEYS.roomPrefix}${roomId}`, task);
  }

  #load(roomId: RoomId): Room | null {
    return decodeRoom(readItem(this.#storage, this.#key(roomId)));
  }

  /** Writes the room and tells listeners in this tab. */
  #save(room: Room): void {
    writeItem(this.#storage, this.#key(room.id), encodeRoom(room));
    this.#notify(room.id, room);
  }

  #notify(roomId: RoomId, room: Room | null): void {
    for (const listener of this.#listeners.get(roomId) ?? []) listener(room);
  }

  #unusedRoomId(): RoomId {
    for (let attempt = 0; attempt < MAX_ID_ATTEMPTS; attempt += 1) {
      const id = generateRoomId();
      if (readItem(this.#storage, this.#key(id)) === null) return id;
    }
    throw new Error("Could not find an unused room id.");
  }

  #newParticipant(name: string, role: Participant["role"]): Participant {
    return {
      id: crypto.randomUUID() as ParticipantId,
      name,
      role,
      joinedAt: this.#timestamp(),
    };
  }

  #timestamp(): string {
    return this.#now().toISOString();
  }

  #key(roomId: RoomId): string {
    return `${STORAGE_KEYS.roomPrefix}${roomId}`;
  }
}
