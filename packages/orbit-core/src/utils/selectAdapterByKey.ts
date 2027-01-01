/**
 * @file
 * This module provides adapter selection functionality for the Orbit system.
 * Part of the core infrastructure for managing blockchain adapters.
 */

import { OrbitAdapter, OrbitGenericAdapter } from '../types';

/**
 * Selects the adapter of a chain family from one adapter or a list of them.
 *
 * @typeParam A - Type extending basic adapter interface with a key property
 *
 * @param options - Selection configuration object
 * @param options.adapterKey - The chain family asked for, or `undefined` where it is not known, as in a record saved
 * without one
 * @param options.adapter - Single adapter or array of adapters to search within
 *
 * @returns The adapter of that family, or `undefined` where there is none: the adapter of another family is never given
 * in its place, also when it is the only one. Without `adapterKey`, the adapter when it is the only one, otherwise
 * `undefined`.
 *
 * @remarks
 * Logs a warning where no adapter is found, and an error where none was given.
 *
 * @example
 * ```typescript
 * const adapter = [
 *   { key: OrbitAdapter.SOLANA, connect: async () => {...} },
 *   { key: OrbitAdapter.EVM, connect: async () => {...} }
 * ];
 *
 * selectAdapterByKey({ adapterKey: OrbitAdapter.EVM, adapter }); // the EVM adapter
 * selectAdapterByKey({ adapterKey: OrbitAdapter.EVM, adapter: adapter[0] }); // undefined: it is the Solana one
 * ```
 */
export const selectAdapterByKey = <A extends { key: OrbitAdapter }>({
  adapterKey,
  adapter,
}: { adapterKey: OrbitAdapter | undefined } & OrbitGenericAdapter<A>): A | undefined => {
  const adapters = Array.isArray(adapter) ? adapter : adapter ? [adapter] : [];
  if (adapters.length === 0) {
    console.error('Adapter selection failed: The provided adapters array is empty.');
    return undefined;
  }

  if (!adapterKey && adapters.length === 1) return adapters[0];

  const foundAdapter = adapters.find((a) => a.key === adapterKey);
  if (!foundAdapter) {
    const given = adapters.map((a) => `"${a.key}"`).join(', ');
    console.warn(`No adapter found for key: "${adapterKey}". Adapters given: ${given}.`);
  }
  return foundAdapter;
};
