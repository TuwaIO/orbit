import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  IMPERSONATED_ADDRESS_STORAGE_KEY,
  IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY,
  impersonatedHelpers,
  solanaImpersonatedHelpers,
} from './impersonatedHelpers';

const VALID_EVM = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
const VALID_SOLANA = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

describe('impersonatedHelpers & solanaImpersonatedHelpers', () => {
  let store: Record<string, string> = {};

  const localStorageMock = {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };

  beforeEach(() => {
    store = {};
    vi.clearAllMocks();
    vi.stubGlobal('window', { localStorage: localStorageMock });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stores EVM and Solana impersonated addresses under distinct keys without collision', () => {
    expect(IMPERSONATED_ADDRESS_STORAGE_KEY).toBe('satellite-connect:impersonatedAddress');
    expect(IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY).toBe('satellite-connect:impersonatedSolanaAddress');
    expect(IMPERSONATED_ADDRESS_STORAGE_KEY).not.toBe(IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY);

    impersonatedHelpers.setImpersonated(VALID_EVM);
    solanaImpersonatedHelpers.setImpersonated(VALID_SOLANA);

    expect(store[IMPERSONATED_ADDRESS_STORAGE_KEY]).toBe(VALID_EVM);
    expect(store[IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY]).toBe(VALID_SOLANA);
    expect(impersonatedHelpers.getImpersonated()).toBe(VALID_EVM);
    expect(impersonatedHelpers.getImpersonatedEvm()).toBe(VALID_EVM);
    expect(solanaImpersonatedHelpers.getImpersonated()).toBe(VALID_SOLANA);
    expect(impersonatedHelpers.getImpersonatedSolana()).toBe(VALID_SOLANA);

    impersonatedHelpers.removeImpersonated();
    expect(impersonatedHelpers.getImpersonated()).toBeNull();
    expect(solanaImpersonatedHelpers.getImpersonated()).toBe(VALID_SOLANA);

    solanaImpersonatedHelpers.removeImpersonated();
    expect(solanaImpersonatedHelpers.getImpersonated()).toBeNull();
  });

  it('trims whitespace when storing and reading Solana impersonated addresses', () => {
    solanaImpersonatedHelpers.setImpersonated(`  ${VALID_SOLANA}  `);
    expect(store[IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY]).toBe(VALID_SOLANA);
    expect(solanaImpersonatedHelpers.getImpersonated()).toBe(VALID_SOLANA);
  });

  it('rejects EVM addresses and invalid strings when setting a Solana impersonated address', () => {
    expect(() => solanaImpersonatedHelpers.setImpersonated(VALID_EVM)).toThrow('Invalid Solana impersonated address.');
    expect(() => solanaImpersonatedHelpers.setImpersonated('z'.repeat(44))).toThrow(
      'Invalid Solana impersonated address.',
    );
    expect(() => solanaImpersonatedHelpers.setImpersonated('2'.repeat(32))).toThrow(
      'Invalid Solana impersonated address.',
    );
    expect(() => solanaImpersonatedHelpers.setImpersonated('')).toThrow('Invalid Solana impersonated address.');
    expect(() => impersonatedHelpers.setImpersonatedSolana('not-an-address')).toThrow(
      'Invalid Solana impersonated address.',
    );
    expect(store[IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY]).toBeUndefined();
  });

  it('returns null when storage contains an invalid or EVM address under the Solana key', () => {
    store[IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY] = VALID_EVM;
    expect(solanaImpersonatedHelpers.getImpersonated()).toBeNull();

    store[IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY] = 'z'.repeat(44);
    expect(impersonatedHelpers.getImpersonatedSolana()).toBeNull();
  });

  it('returns null from getImpersonatedEvm when storage contains a Solana or invalid address', () => {
    store[IMPERSONATED_ADDRESS_STORAGE_KEY] = VALID_SOLANA;
    expect(impersonatedHelpers.getImpersonatedEvm()).toBeNull();

    store[IMPERSONATED_ADDRESS_STORAGE_KEY] = '0x123';
    expect(impersonatedHelpers.getImpersonatedEvm()).toBeNull();

    store[IMPERSONATED_ADDRESS_STORAGE_KEY] = ` ${VALID_EVM} `;
    expect(impersonatedHelpers.getImpersonatedEvm()).toBe(VALID_EVM);
  });

  it('removes both EVM and Solana impersonated addresses via removeAllImpersonated', () => {
    impersonatedHelpers.setImpersonated(VALID_EVM);
    impersonatedHelpers.setImpersonatedSolana(VALID_SOLANA);

    impersonatedHelpers.removeAllImpersonated();

    expect(store[IMPERSONATED_ADDRESS_STORAGE_KEY]).toBeUndefined();
    expect(store[IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY]).toBeUndefined();
  });

  it('returns undefined in SSR and handles blocked storage without throwing', () => {
    vi.stubGlobal('window', undefined);
    expect(solanaImpersonatedHelpers.getImpersonated()).toBeUndefined();
    expect(impersonatedHelpers.getImpersonatedSolana()).toBeUndefined();
    expect(impersonatedHelpers.getImpersonatedEvm()).toBeUndefined();
    expect(solanaImpersonatedHelpers.setImpersonated(VALID_SOLANA)).toBeUndefined();
    expect(solanaImpersonatedHelpers.removeImpersonated()).toBeUndefined();

    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('Blocked');
      },
    });
    expect(solanaImpersonatedHelpers.getImpersonated()).toBeNull();
    expect(impersonatedHelpers.getImpersonatedEvm()).toBeNull();
    expect(solanaImpersonatedHelpers.setImpersonated(VALID_SOLANA)).toBeUndefined();
    expect(solanaImpersonatedHelpers.removeImpersonated()).toBeUndefined();
  });

  it('catches QuotaExceededError and SecurityError on write/remove and continues removeAllImpersonated', () => {
    const quotaError = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
    const securityError = () => {
      throw new DOMException('Access denied', 'SecurityError');
    };

    const removeItem = vi.fn((key: string) => {
      if (key === IMPERSONATED_ADDRESS_STORAGE_KEY) {
        securityError();
      }
      delete store[key];
    });

    store[IMPERSONATED_ADDRESS_STORAGE_KEY] = VALID_EVM;
    store[IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY] = VALID_SOLANA;

    vi.stubGlobal('window', {
      localStorage: {
        ...localStorageMock,
        setItem: vi.fn(quotaError),
        removeItem,
      },
    });

    expect(() => impersonatedHelpers.setImpersonated(VALID_EVM)).not.toThrow();
    expect(() => solanaImpersonatedHelpers.setImpersonated(VALID_SOLANA)).not.toThrow();
    expect(() => impersonatedHelpers.removeImpersonated()).not.toThrow();
    expect(() => impersonatedHelpers.removeAllImpersonated()).not.toThrow();
    // An error removing the EVM key must not abort clearing the Solana key.
    expect(removeItem).toHaveBeenCalledWith(IMPERSONATED_ADDRESS_STORAGE_KEY);
    expect(removeItem).toHaveBeenCalledWith(IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY);
    expect(store[IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY]).toBeUndefined();
  });
});
