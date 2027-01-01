import type { SolanaClusterMoniker, SolanaRpcUrl } from '../types';
import { resolveSolanaRpcUrls } from './resolveSolanaRpcUrl';

/**
 * Clients keyed strictly by their resolved RPC URLs so callers with custom or private RPC endpoints
 * never leak their cached client into the default moniker cache for callers that omit `rpcUrls`.
 *
 * @param create - Makes a client over these URLs.
 * @returns The cache: `get` takes a URL or a moniker with the optional URLs of the clusters, `clear` forgets every client.
 * @internal
 */
export function createClientCache<TClient>(create: (urls: readonly [string, ...string[]]) => TClient) {
  const clients = new Map<string, TClient>();
  return {
    get(rpcUrlOrMoniker: string, rpcUrls?: Partial<Record<SolanaClusterMoniker, SolanaRpcUrl>>): TClient {
      const urls = resolveSolanaRpcUrls(rpcUrlOrMoniker, rpcUrls);
      // Key only by resolved URLs so a private rpcUrl never aliases the shared cluster moniker entry.
      const key = urls.join('\0');
      const cached = clients.get(key);
      if (cached) return cached;

      const client = create(urls);
      clients.set(key, client);
      return client;
    },
    clear(): void {
      clients.clear();
    },
  };
}
