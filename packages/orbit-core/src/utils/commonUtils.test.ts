import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import { OrbitAdapter } from '../types';
import { delay } from './delay';
import { filterUniqueByKey } from './filterUniqueByKey';
import { normalizeError } from './normalizeError';
import { selectAdapterByKey } from './selectAdapterByKey';
import { waitFor } from './waitFor';

describe('commonUtils', () => {
  describe('filterUniqueByKey', () => {
    it('removes duplicate objects by specified key', () => {
      const items = [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
        { id: 1, name: 'Alice Duplicate' },
        { id: 3, name: 'Charlie' },
      ];

      const filtered = filterUniqueByKey(items, 'id');
      expect(filtered).toHaveLength(3);
      expect(filtered.map((item) => item.id)).toEqual([1, 2, 3]);
    });
  });

  describe('delay', () => {
    it('resolves properly after delay with provided value', async () => {
      await expect(delay('ready', 10)).resolves.toBe('ready');
    });
  });

  describe('waitFor', () => {
    it('resolves when predicate returns true', async () => {
      let count = 0;
      setTimeout(() => {
        count = 5;
      }, 30);

      await waitFor(() => count === 5, 200, 10);
      expect(count).toBe(5);
    });

    it('rejects if timeout is reached', async () => {
      await expect(waitFor(() => false, 50, 10)).rejects.toThrow('Predicate not fulfilled in time');
    });
  });

  describe('normalizeError', () => {
    it('normalizes standard Error instance', () => {
      const err = new Error('User rejected');
      const normalized = normalizeError(err);
      expect(normalized.message).toBe('User rejected');
    });

    it('normalizes string error', () => {
      const normalized = normalizeError('Network error');
      expect(normalized.message).toBe('Network error');
    });

    it('normalizes unknown error types', () => {
      const normalized = normalizeError(null);
      expect(normalized).toBeDefined();
      expect(normalized.message).toBeDefined();
    });
  });

  describe('selectAdapterByKey', () => {
    const evmAdapter = { key: OrbitAdapter.EVM, name: 'evm' };
    const solanaAdapter = { key: OrbitAdapter.SOLANA, name: 'solana' };
    let warn: MockInstance<typeof console.warn>;

    beforeEach(() => {
      warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('selects the adapter of the key, from a list and when it is given alone', () => {
      expect(selectAdapterByKey({ adapterKey: OrbitAdapter.SOLANA, adapter: [evmAdapter, solanaAdapter] })).toBe(
        solanaAdapter,
      );
      expect(selectAdapterByKey({ adapterKey: OrbitAdapter.EVM, adapter: evmAdapter })).toBe(evmAdapter);
      expect(warn).not.toHaveBeenCalled();
    });

    // The adapter of one chain family cannot read a transaction of another one
    it('gives no adapter of another family in place of the one asked for', () => {
      expect(selectAdapterByKey({ adapterKey: OrbitAdapter.SOLANA, adapter: evmAdapter })).toBeUndefined();
      expect(selectAdapterByKey({ adapterKey: OrbitAdapter.SOLANA, adapter: [evmAdapter] })).toBeUndefined();
      expect(warn).toHaveBeenLastCalledWith('No adapter found for key: "solana". Adapters given: "evm".');
      expect(
        selectAdapterByKey({ adapterKey: OrbitAdapter.Starknet, adapter: [evmAdapter, solanaAdapter] }),
      ).toBeUndefined();
      expect(warn).toHaveBeenLastCalledWith('No adapter found for key: "starknet". Adapters given: "evm", "solana".');
    });

    it('gives the only adapter where no key is known, and none where there are several', () => {
      expect(selectAdapterByKey({ adapterKey: undefined, adapter: evmAdapter })).toBe(evmAdapter);
      expect(selectAdapterByKey({ adapterKey: undefined, adapter: [evmAdapter] })).toBe(evmAdapter);
      expect(warn).not.toHaveBeenCalled();
      expect(selectAdapterByKey({ adapterKey: undefined, adapter: [evmAdapter, solanaAdapter] })).toBeUndefined();
    });

    it('gives nothing where no adapter was given', () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(selectAdapterByKey({ adapterKey: OrbitAdapter.EVM, adapter: [] })).toBeUndefined();
      expect(selectAdapterByKey({ adapterKey: undefined, adapter: [] })).toBeUndefined();
      // A page that has no adapter yet draws without one
      expect(selectAdapterByKey({ adapterKey: OrbitAdapter.EVM, adapter: undefined as never })).toBeUndefined();
      expect(error).toHaveBeenCalledTimes(3);
    });
  });
});
