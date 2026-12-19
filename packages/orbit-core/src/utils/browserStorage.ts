/**
 * The storage of the browser, reached safely. A browser that blocks site data throws on reaching `window.localStorage`,
 * not on what is called on it, so a guard on `typeof window` is not enough.
 *
 * @param area - The storage to reach: `localStorage` (default) or `sessionStorage`.
 * @returns The storage, or `null` without a browser or when the browser refuses it.
 */
export function getBrowserStorage(area: 'localStorage' | 'sessionStorage' = 'localStorage'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window[area] ?? null;
  } catch {
    return null;
  }
}

/**
 * Reads a value of the browser's storage. Never throws.
 *
 * @param key - The storage key.
 * @param area - The storage to read: `localStorage` (default) or `sessionStorage`.
 * @returns The value, or `null` when it is not set, without a browser, or when the browser refuses it.
 */
export function readBrowserStorage(
  key: string,
  area: 'localStorage' | 'sessionStorage' = 'localStorage',
): string | null {
  try {
    return getBrowserStorage(area)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/**
 * Writes a value to browser storage without throwing when storage is full or restricted.
 *
 * @param storage - The storage instance (or `null` when unavailable).
 * @param key - The storage key.
 * @param value - The string value to store.
 */
export function safeSetItem(storage: Storage | null, key: string, value: string): void {
  // Wallet state persistence is best-effort: full or restricted browser storage must not crash connect or reload flows.
  try {
    storage?.setItem(key, value);
  } catch {
    // Ignore QuotaExceededError / SecurityError from browser storage.
  }
}

/**
 * Removes a key from browser storage without throwing when storage access is denied.
 *
 * @param storage - The storage instance (or `null` when unavailable).
 * @param key - The storage key to remove.
 */
export function safeRemoveItem(storage: Storage | null, key: string): void {
  // Best-effort cleanup ensures a storage SecurityError never aborts disconnect or subsequent key removals.
  try {
    storage?.removeItem(key);
  } catch {
    // Ignore SecurityError or other storage access failures.
  }
}
