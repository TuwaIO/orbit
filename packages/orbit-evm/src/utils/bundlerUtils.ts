/**
 * @file Utilities for Pimlico and ERC-4337 Bundler client instantiation with local in-memory caching.
 */

import { type Config, getWalletClient } from '@wagmi/core';
import {
  type Chain,
  type Client,
  createPublicClient,
  type Hex,
  hexToBigInt,
  http,
  type HttpTransport,
  pad,
  type PublicClient,
  type WalletClient,
} from 'viem';
import {
  type BundlerClient,
  type BundlerClientConfig,
  createBundlerClient,
  createPaymasterClient,
  type PaymasterClient,
  toSoladySmartAccount,
  type ToSoladySmartAccountReturnType,
} from 'viem/account-abstraction';
import { toAccount } from 'viem/accounts';
import { estimateFeesPerGas } from 'viem/actions';

/**
 * Exported alias for Solady Smart Account type.
 */
export type SoladySmartAccount = ToSoladySmartAccountReturnType;

/**
 * Configuration options for generating Pimlico Bundler RPC URLs.
 */
export interface PimlicoUrlConfig {
  /** Target EVM chain ID (e.g. 1 for Ethereum Mainnet, 11155111 for Sepolia). */
  chainId: number;
  /** Optional Pimlico API key. If omitted, falls back to public RPC or bundlerUrl. */
  apiKey?: string;
  /** Optional explicit custom bundler RPC URL that takes precedence. */
  bundlerUrl?: string;
}

/**
 * Optional additional configuration forwarded to Viem's createBundlerClient.
 */
export type BundlerRpcClientConfig = PimlicoUrlConfig &
  Partial<Omit<BundlerClientConfig<HttpTransport>, 'transport' | 'client'>> & {
    /** Optional execution client or public client used for fee estimation. */
    client?: Client | PublicClient;
  };

/**
 * Parameters for creating a Solady ERC-4337 Smart Account.
 */
export interface CreateSoladySmartAccountParams {
  /** The client used to interact with the blockchain. */
  client: Parameters<typeof toSoladySmartAccount>[0]['client'];
  /** The connected WalletClient (e.g. from Wagmi or browser provider) representing the EOA owner. */
  walletClient: WalletClient;
  /**
   * Optional 32-byte salt for deterministic counterfactual deployment.
   * Defaults to right-padded EOA address to satisfy Solady factory owner-prefix verification.
   */
  salt?: Hex;
}

/**
 * Configuration options for instantiating a Pimlico-powered ERC-4337 Smart Account client.
 */
export interface PimlicoSmartAccountClientConfig {
  /** Target EVM chain. */
  chain: Chain;
  /** The connected WalletClient representing the EOA signer. */
  walletClient?: WalletClient;
  /** Wagmi Config used to resolve the walletClient if not explicitly provided. */
  wagmiConfig?: Config;
  /** Optional public client for reading chain state. If omitted, one is created automatically. */
  client?: PublicClient | Client;
  /** Optional Pimlico API key. */
  apiKey?: string;
  /** Optional explicit custom bundler RPC URL. */
  bundlerUrl?: string;
  /** Optional RPC URL for public client execution transport (e.g., Alchemy / Infura). */
  rpcUrl?: string;
  /**
   * Whether to configure and attach Pimlico paymaster for gas sponsorship.
   * Defaults to true if apiKey or bundlerUrl is provided.
   */
  sponsor?: boolean;
  /** Optional 32-byte salt for Solady smart account. */
  salt?: Hex;
}

/**
 * Result object returned by `createPimlicoSmartAccountClient`.
 */
export interface PimlicoSmartAccountClientResult {
  /** The instantiated Solady smart account instance. */
  account: SoladySmartAccount;
  /** The configured Viem Bundler client. */
  bundlerClient: BundlerClient<HttpTransport>;
  /** The public client used for chain state reads and fee estimation. */
  publicClient: PublicClient;
  /** The Pimlico paymaster client if gas sponsorship is enabled. */
  paymasterClient?: PaymasterClient;
}

/**
 * In-memory cache for resolved Pimlico RPC URLs.
 * @internal
 */
const pimlicoUrlCache = new Map<string, string>();

/**
 * In-memory cache for Bundler Client instances.
 * @internal
 */
const bundlerClientCache = new Map<string, BundlerClient<HttpTransport>>();

/**
 * In-memory cache for Paymaster Client instances, keyed by resolved RPC URL.
 * @internal
 */
const paymasterClientCache = new Map<string, PaymasterClient>();

/**
 * Computes a unique cache key for a PimlicoUrlConfig.
 */
function getPimlicoCacheKey(config: PimlicoUrlConfig): string {
  if (config.bundlerUrl) {
    return `custom:${config.bundlerUrl.trim()}`;
  }
  return `${config.chainId}:${config.apiKey?.trim() ?? 'public'}`;
}

/** The options a cached client is told apart by. */
const CACHED_OPTIONS: ReadonlySet<string> = new Set<keyof BundlerRpcClientConfig>([
  'chainId',
  'apiKey',
  'bundlerUrl',
  'paymaster',
  'client',
]);

/**
 * Computes a unique cache key for a BundlerRpcClientConfig, or `undefined` for one with any other option: a client with
 * an account, a paymaster context or fees of its own is no other caller's.
 */
function getBundlerCacheKey(config: BundlerRpcClientConfig): string | undefined {
  if (Object.entries(config).some(([option, value]) => value !== undefined && !CACHED_OPTIONS.has(option))) {
    return undefined;
  }
  const rpcUrl = createPimlicoRpcUrl(config);
  const hasPaymaster = Boolean(config.paymaster);
  const hasClient = Boolean(config.client);
  return `${rpcUrl}:pm=${hasPaymaster}:client=${hasClient}`;
}

/**
 * Creates and caches a Pimlico RPC URL based on provided configuration.
 *
 * Priority order:
 * 1. Explicit `bundlerUrl` (if provided, returned directly).
 * 2. Dedicated Pimlico endpoint `https://api.pimlico.io/v2/${chainId}/rpc?apikey=${apiKey}` (if apiKey provided).
 * 3. Public community endpoint `https://public.pimlico.io/v2/${chainId}/rpc` (fallback).
 *
 * @param config - The Pimlico URL configuration.
 * @returns The resolved Bundler RPC URL string.
 */
export function createPimlicoRpcUrl(config: PimlicoUrlConfig): string {
  const cacheKey = getPimlicoCacheKey(config);
  const cachedUrl = pimlicoUrlCache.get(cacheKey);
  if (cachedUrl) {
    return cachedUrl;
  }

  let resolvedUrl: string;
  if (config.bundlerUrl) {
    resolvedUrl = config.bundlerUrl.trim();
  } else if (config.apiKey) {
    resolvedUrl = `https://api.pimlico.io/v2/${config.chainId}/rpc?apikey=${config.apiKey.trim()}`;
  } else {
    resolvedUrl = `https://public.pimlico.io/v2/${config.chainId}/rpc`;
  }

  pimlicoUrlCache.set(cacheKey, resolvedUrl);
  return resolvedUrl;
}

/** The fee pairs `pimlico_getUserOperationGasPrice` answers with, by speed. */
type PimlicoGasPrice = Record<'slow' | 'standard' | 'fast', { maxFeePerGas: Hex; maxPriorityFeePerGas: Hex }>;

/** JSON-RPC codes of a bundler that does not have a method. */
const METHOD_MISSING_CODES = new Set([-32601, -32004]);

/**
 * The fees of a user operation: the `fast` price of `pimlico_getUserOperationGasPrice`, below which Pimlico refuses
 * an operation, or, from a bundler without that method, the fees of the chain estimated through `client`.
 */
async function userOperationFees(bundlerClient: Client, client?: Client | PublicClient) {
  try {
    const price = (await bundlerClient.request({
      method: 'pimlico_getUserOperationGasPrice',
    } as never)) as PimlicoGasPrice;
    return {
      maxFeePerGas: hexToBigInt(price.fast.maxFeePerGas),
      maxPriorityFeePerGas: hexToBigInt(price.fast.maxPriorityFeePerGas),
    };
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (!client || code === undefined || !METHOD_MISSING_CODES.has(code)) throw error;
    return estimateFeesPerGas(client);
  }
}

/**
 * Creates or retrieves a cached Viem Bundler Client configured for the resolved Pimlico endpoint.
 *
 * User operations sent with it are priced at the `fast` gas price of `pimlico_getUserOperationGasPrice` (Pimlico
 * refuses operations priced below it); a bundler without that method gets the fees of the chain, estimated through
 * `config.client`. Pass `userOperation.estimateFeesPerGas` to price them yourself.
 *
 * Side effects: caches the client in memory by its URL and by whether it has a paymaster and a client, unless `config`
 * has any other option (`account`, `paymasterContext`, `userOperation`, `pollingInterval`…): that makes a client of its
 * own on every call. Each user operation sent with a client requests the gas price from the bundler.
 *
 * @param config - Bundler URL and optional client configuration parameters.
 * @returns Cached or newly instantiated BundlerClient.
 */
export function createBundlerRpcClient(config: BundlerRpcClientConfig): BundlerClient<HttpTransport> {
  const cacheKey = getBundlerCacheKey(config);
  const cachedClient = cacheKey === undefined ? undefined : bundlerClientCache.get(cacheKey);
  if (cachedClient) {
    return cachedClient;
  }

  const rpcUrl = createPimlicoRpcUrl(config);
  const bundlerOptions = { ...config };
  delete bundlerOptions.bundlerUrl;
  delete bundlerOptions.apiKey;

  const client = createBundlerClient({
    ...bundlerOptions,
    transport: http(rpcUrl),
    userOperation: {
      ...bundlerOptions.userOperation,
      // The fees of the chain are too low for Pimlico, which prices user operations itself
      estimateFeesPerGas:
        bundlerOptions.userOperation?.estimateFeesPerGas ??
        (({ bundlerClient }) => userOperationFees(bundlerClient, config.client)),
    },
  });

  if (cacheKey !== undefined) bundlerClientCache.set(cacheKey, client);
  return client;
}

/**
 * Creates or retrieves a cached Viem Paymaster Client configured with the resolved Pimlico RPC endpoint.
 * Side effect: stores the client in an in-memory cache keyed by the resolved RPC URL (see `clearBundlerCache`).
 *
 * @param config - Pimlico URL configuration.
 * @returns Cached or newly instantiated PaymasterClient configured for Pimlico gas sponsorship.
 */
export function createPimlicoPaymasterClient(config: PimlicoUrlConfig): PaymasterClient {
  const rpcUrl = createPimlicoRpcUrl(config);
  const cachedClient = paymasterClientCache.get(rpcUrl);
  if (cachedClient) {
    return cachedClient;
  }

  const client = createPaymasterClient({
    transport: http(rpcUrl),
  });

  paymasterClientCache.set(rpcUrl, client);
  return client;
}

/**
 * Instantiates a Solady ERC-4337 smart account with automatic wallet signing delegation
 * and Solady factory-compliant deterministic salt.
 *
 * @param params - Configuration parameters including client and walletClient.
 * @returns Promise resolving to the initialized SoladySmartAccount.
 */
export async function createSoladySmartAccount({
  client,
  walletClient,
  salt,
}: CreateSoladySmartAccountParams): Promise<SoladySmartAccount> {
  if (!walletClient.account) {
    throw new Error('WalletClient must have an active account.');
  }

  const ownerAccount = walletClient.account;

  const owner = toAccount({
    address: ownerAccount.address,
    async signMessage({ message }) {
      return walletClient.signMessage({
        account: ownerAccount,
        message,
      });
    },
    async signTransaction(tx) {
      return walletClient.signTransaction({
        account: ownerAccount,
        ...tx,
      } as Parameters<typeof walletClient.signTransaction>[0]);
    },
    async signTypedData(typedData) {
      return walletClient.signTypedData({
        account: ownerAccount,
        ...typedData,
      } as Parameters<typeof walletClient.signTypedData>[0]);
    },
  });

  const accountSalt = salt ?? pad(ownerAccount.address, { dir: 'right', size: 32 });

  return toSoladySmartAccount({
    client,
    owner,
    salt: accountSalt,
  });
}

/**
 * High-level orchestration utility that instantiates a Solady smart account,
 * configures a Pimlico paymaster (sponsorship), and binds them to a Pimlico Bundler client. The bundler client prices
 * user operations at Pimlico's gas price (see {@link createBundlerRpcClient}).
 *
 * @param config - Configuration options including chain, wallet/wagmi, and Pimlico credentials.
 * @returns Promise resolving to { account, bundlerClient, publicClient, paymasterClient }.
 */
export async function createPimlicoSmartAccountClient(
  config: PimlicoSmartAccountClientConfig,
): Promise<PimlicoSmartAccountClientResult> {
  const { chain, apiKey, bundlerUrl, rpcUrl, salt, sponsor = Boolean(apiKey || bundlerUrl) } = config;

  let resolvedWalletClient = config.walletClient;
  if (!resolvedWalletClient && config.wagmiConfig) {
    resolvedWalletClient = (await getWalletClient(config.wagmiConfig, {
      chainId: chain.id,
    })) as WalletClient | undefined;
  }

  if (!resolvedWalletClient || !resolvedWalletClient.account) {
    throw new Error('Active wallet connection with account is required (provide walletClient or wagmiConfig).');
  }

  const publicClient =
    (config.client as PublicClient | undefined) ??
    createPublicClient({
      chain,
      transport: rpcUrl ? http(rpcUrl) : http(),
    });

  const account = await createSoladySmartAccount({
    client: publicClient,
    walletClient: resolvedWalletClient,
    salt,
  });

  const paymasterClient =
    sponsor && (apiKey || bundlerUrl)
      ? createPimlicoPaymasterClient({
          chainId: chain.id,
          apiKey,
          bundlerUrl,
        })
      : undefined;

  const bundlerClient = createBundlerRpcClient({
    chainId: chain.id,
    apiKey,
    bundlerUrl,
    client: publicClient,
    ...(paymasterClient ? { paymaster: paymasterClient } : {}),
  });

  return {
    account,
    bundlerClient,
    publicClient,
    paymasterClient,
  };
}

/**
 * Clears the in-memory caches of Pimlico URLs, Bundler clients and Paymaster clients.
 * Useful for testing and resetting runtime state (e.g. after rotating an API key).
 */
export function clearBundlerCache(): void {
  pimlicoUrlCache.clear();
  bundlerClientCache.clear();
  paymasterClientCache.clear();
}
