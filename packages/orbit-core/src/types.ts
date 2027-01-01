/**
 * @file
 * Core type definitions for the Orbit blockchain adapter system.
 * This file contains fundamental enums and types that define the supported blockchain architectures
 * and their adapter interfaces.
 */

// =================================================================================================
// 1. ENUMS AND CORE TRANSACTION TYPES
// =================================================================================================

/**
 * Defines the supported blockchain adapters in the Orbit system.
 * Each adapter corresponds to a specific blockchain architecture and implements
 * the necessary interfaces for that chain's functionality.
 *
 * New members come in minor versions: keep a default branch.
 *
 * @enum {string}
 *
 * @example
 * ```typescript
 * // Using adapter types in configuration
 * const config = {
 *   chainType: OrbitAdapter.EVM,
 *   // other configuration...
 * };
 *
 * // Checking adapter compatibility
 * if (chainType === OrbitAdapter.SOLANA) {
 *   // Solana-specific logic
 * }
 * ```
 */
export enum OrbitAdapter {
  /**
   * For Ethereum Virtual Machine (EVM) compatible chains.
   * Supports networks like:
   * - Ethereum Mainnet
   * - Polygon
   * - Binance Smart Chain
   * - Avalanche
   * - Other EVM-compatible L1/L2 chains
   */
  EVM = 'evm',

  /**
   * For the Solana blockchain.
   * Supports:
   * - Solana Mainnet
   * - Devnet
   * - Testnet
   */
  SOLANA = 'solana',

  /**
   * For the Starknet L2 network. Reserved: no package implements it yet, and until one does it may be renamed or
   * removed in a minor version.
   *
   * @experimental
   */
  Starknet = 'starknet',
}

/**
 * Generic type for creating blockchain adapters with type safety.
 * This type ensures that all adapters implement the required interface
 * and are properly keyed by their blockchain type.
 *
 * @typeParam A - Type that extends the base adapter interface with a key property
 *
 * @property {A | A[]} adapter - Single adapter instance or array of adapters
 *
 * @example
 * ```typescript
 * // Single adapter implementation
 * interface EVMAdapter extends BaseAdapter {
 *   key: OrbitAdapter.EVM;
 *   // EVM-specific methods...
 * }
 * const evmConfig: OrbitGenericAdapter<EVMAdapter> = {
 *   adapter: {
 *     key: OrbitAdapter.EVM,
 *     // implementation...
 *   }
 * };
 *
 * // Multiple adapters
 * const multiChainConfig: OrbitGenericAdapter<EVMAdapter> = {
 *   adapter: [
 *     { key: OrbitAdapter.EVM, ... },
 *     { key: OrbitAdapter.SOLANA, ... }
 *   ]
 * };
 * ```
 */
export type OrbitGenericAdapter<A extends { key: OrbitAdapter }> = {
  adapter: A | A[];
};

/**
 * Minimal contract shared by chain adapters: explorer links plus optional name-service lookups.
 * Combine it with a `key: OrbitAdapter` property to register an adapter for {@link selectAdapterByKey}.
 */
export type BaseAdapter = {
  /**
   * Generates blockchain explorer URL
   * @returns Explorer URL or undefined if not available
   */
  getExplorerUrl: (url?: string, chainId?: string | number) => string | undefined;

  /** Optional method to resolve ENS-like names */
  getName?: (address: string) => Promise<string | null>;

  /** Optional method to get avatar for resolved names */
  getAvatar?: (name: string) => Promise<string | null>;

  /** Optional method to resolve names to addresses */
  getAddress?: (name: string) => Promise<string | null>;
};

/**
 * Type representing a connector identifier in format "OrbitAdapter:connector". The `starknet:` form is experimental, as
 * {@link OrbitAdapter.Starknet} is.
 * @example "evm:metamask" | "solana:phantom"
 */
export type ConnectorType = `${OrbitAdapter}:${string}`;

/**
 * Array of chain identifiers (replaces IdentifierArray from @wallet-standard/base)
 * Can contain strings, numbers, or other primitive types
 *
 * @example
 * ```typescript
 * const chainIds: ChainIdentifierArray = ['ethereum', 1, 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'];
 * ```
 */
export type ChainIdentifierArray = readonly (string | number)[];
