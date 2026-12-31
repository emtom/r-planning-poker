/**
 * Web Storage access that never throws.
 *
 * Browsers can block storage (privacy modes, full quota, disabled
 * cookies). The app must keep working then, only without persistence.
 */

export function readItem(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeItem(storage: Storage, key: string, value: string): void {
  try {
    storage.setItem(key, value);
  } catch (error) {
    console.warn(`Could not write "${key}" to storage.`, error);
  }
}

export function removeItem(storage: Storage, key: string): void {
  try {
    storage.removeItem(key);
  } catch {
    // Nothing to clean up if storage is unavailable.
  }
}

/**
 * Calls `listener` with the new value when another tab changes `key`.
 * Writes in this tab fire no event. Returns a function that stops it.
 */
export function watchItem(
  storage: Storage,
  key: string,
  listener: (value: string | null) => void,
): () => void {
  const handleStorage = (event: StorageEvent): void => {
    // `event.key` is `null` when another tab clears the whole storage.
    if (event.storageArea !== storage) return;
    if (event.key !== null && event.key !== key) return;
    listener(readItem(storage, key));
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener("storage", handleStorage);
  };
}
