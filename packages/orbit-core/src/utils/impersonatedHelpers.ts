import { isEvmAddress, isSolanaAddress } from './addressValidation';
import { getBrowserStorage, readBrowserStorage, safeRemoveItem, safeSetItem } from './browserStorage';

/**
 * Local storage key for the EVM impersonated address.
 */
export const IMPERSONATED_ADDRESS_STORAGE_KEY = 'satellite-connect:impersonatedAddress';

/**
 * Dedicated local storage key for the Solana view-only impersonated address.
 * Kept separate from {@link IMPERSONATED_ADDRESS_STORAGE_KEY} so EVM and Solana impersonated
 * addresses never collide.
 */
export const IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY = 'satellite-connect:impersonatedSolanaAddress';

function readValidatedSolanaAddress(): string | null {
  const stored = readBrowserStorage(IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY);
  if (!stored) return null;
  const trimmed = stored.trim();
  return isSolanaAddress(trimmed) ? trimmed : null;
}

function readValidatedEvmAddress(): string | null {
  const stored = readBrowserStorage(IMPERSONATED_ADDRESS_STORAGE_KEY);
  if (!stored) return null;
  const trimmed = stored.trim();
  return isEvmAddress(trimmed) ? trimmed : null;
}

/**
 * Helper utilities for managing a Solana view-only impersonated wallet address.
 *
 * @remarks
 * Stored in `localStorage` under {@link IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY}
 * (`'satellite-connect:impersonatedSolanaAddress'`), isolated from EVM impersonation storage.
 * Validates Base58 32-byte Solana public keys on both write and read so EVM (`0x`) or malformed
 * strings can never be loaded as a Solana impersonated address. Safe in both browser and SSR
 * environments.
 */
export const solanaImpersonatedHelpers = {
  /** Local storage key used for the Solana impersonated address. */
  STORAGE_KEY: IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY,

  /**
   * Currently stored valid Solana impersonated address from `localStorage`.
   * Returns an empty string if not set, invalid, or in an SSR context.
   */
  impersonatedAddress: readValidatedSolanaAddress() ?? '',

  /**
   * Validates and stores a Solana Base58 32-byte address in `localStorage`.
   *
   * @param address - Solana Base58 public key to impersonate.
   * @throws {Error} When `address` is not a valid 32-byte Base58 Solana address.
   * @returns `undefined` in SSR or blocked-storage contexts, `void` in the browser.
   */
  setImpersonated: (address: string) => {
    const trimmed = typeof address === 'string' ? address.trim() : '';
    if (!isSolanaAddress(trimmed)) {
      throw new Error('Invalid Solana impersonated address.');
    }
    safeSetItem(getBrowserStorage(), IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY, trimmed);
  },

  /**
   * Retrieves the current Solana impersonated address from `localStorage` if it is a valid
   * 32-byte Base58 Solana public key.
   *
   * @returns The validated Solana address, `null` if unset or invalid, or `undefined` in SSR.
   */
  getImpersonated: (): string | null | undefined =>
    typeof window !== 'undefined' ? readValidatedSolanaAddress() : undefined,

  /**
   * Removes the Solana impersonated address from `localStorage`.
   *
   * @returns `undefined` in SSR or blocked-storage contexts, `void` in the browser.
   */
  removeImpersonated: () => safeRemoveItem(getBrowserStorage(), IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY),
};

/**
 * Helper utilities for managing impersonated wallet addresses.
 *
 * @remarks
 * These utilities are used for development, testing, and view-only inspection.
 * EVM impersonated addresses are stored under `'satellite-connect:impersonatedAddress'`;
 * Solana impersonated addresses are stored separately under
 * `'satellite-connect:impersonatedSolanaAddress'` (also exposed via {@link solanaImpersonatedHelpers}).
 * Functions are safe to use in both browser and SSR environments.
 */
export const impersonatedHelpers = {
  /** Local storage key used for the EVM impersonated address. */
  STORAGE_KEY: IMPERSONATED_ADDRESS_STORAGE_KEY,

  /** Local storage key used for the Solana impersonated address. */
  SOLANA_STORAGE_KEY: IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY,

  /**
   * Currently impersonated address from `localStorage`.
   * Returns empty string if not set or in SSR context.
   */
  impersonatedAddress: readBrowserStorage(IMPERSONATED_ADDRESS_STORAGE_KEY) ?? '',

  /**
   * Stores an EVM impersonated address in `localStorage`.
   *
   * @example
   * ```typescript
   * impersonatedHelpers.setImpersonated('0x1234...5678');
   * ```
   *
   * @param address - Ethereum address to impersonate.
   * @returns `undefined` in SSR context, `void` in browser.
   */
  setImpersonated: (address: string) => safeSetItem(getBrowserStorage(), IMPERSONATED_ADDRESS_STORAGE_KEY, address),

  /**
   * Retrieves the current impersonated address from `localStorage`.
   *
   * @example
   * ```typescript
   * const address = impersonatedHelpers.getImpersonated();
   * ```
   * @returns The impersonated address, `null` if not set, or `undefined` in SSR context.
   */
  getImpersonated: () =>
    typeof window !== 'undefined' ? readBrowserStorage(IMPERSONATED_ADDRESS_STORAGE_KEY) : undefined,

  /**
   * Retrieves the current EVM impersonated address from `localStorage` only when it is a valid
   * `0x`-prefixed 20-byte hex address. Rejects Solana or malformed strings by returning `null`.
   *
   * @returns The validated EVM address, `null` if unset or invalid, or `undefined` in SSR context.
   */
  getImpersonatedEvm: (): string | null | undefined =>
    typeof window !== 'undefined' ? readValidatedEvmAddress() : undefined,

  /**
   * Removes the EVM impersonated address from `localStorage`.
   *
   * @returns `undefined` in SSR context, `void` in browser.
   */
  removeImpersonated: () => safeRemoveItem(getBrowserStorage(), IMPERSONATED_ADDRESS_STORAGE_KEY),

  /**
   * Validates and stores a Solana Base58 32-byte impersonated address under the dedicated
   * Solana storage key (`'satellite-connect:impersonatedSolanaAddress'`).
   *
   * @param address - Solana Base58 public key to impersonate.
   * @throws {Error} When `address` is not a valid 32-byte Base58 Solana address.
   */
  setImpersonatedSolana: solanaImpersonatedHelpers.setImpersonated,

  /**
   * Retrieves the current Solana impersonated address if it is a valid 32-byte Base58 public key.
   *
   * @returns The validated Solana address, `null` if unset or invalid, or `undefined` in SSR.
   */
  getImpersonatedSolana: solanaImpersonatedHelpers.getImpersonated,

  /**
   * Removes the Solana impersonated address from `localStorage`.
   */
  removeImpersonatedSolana: solanaImpersonatedHelpers.removeImpersonated,

  /**
   * Removes both the EVM and Solana impersonated addresses from `localStorage`.
   */
  removeAllImpersonated: () => {
    // Remove each key independently via safeRemoveItem so a SecurityError on EVM cleanup never aborts Solana cleanup.
    const storage = getBrowserStorage();
    safeRemoveItem(storage, IMPERSONATED_ADDRESS_STORAGE_KEY);
    safeRemoveItem(storage, IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY);
  },
};
