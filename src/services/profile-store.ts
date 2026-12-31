/**
 * Remembers the last display name, so forms can fill it in for the user.
 * This is the only personal data the app keeps.
 */
import { readItem, writeItem } from "@/lib/safe-storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export interface ProfileStore {
  getDisplayName(): string;
  setDisplayName(name: string): void;
}

export function createProfileStore(storage: Storage): ProfileStore {
  return {
    getDisplayName: () => readItem(storage, STORAGE_KEYS.displayName) ?? "",
    setDisplayName: (name) => {
      writeItem(storage, STORAGE_KEYS.displayName, name);
    },
  };
}
