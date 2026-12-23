import { normalizeError } from '@tuwaio/orbit-core';
import { createPublicClient, http, parseAbi } from 'viem';
import { mainnet } from 'viem/chains';
import { describe, expect, it } from 'vitest';

/** The errors of viem itself, for an endpoint that answers every request with an error. */
const client = createPublicClient({
  chain: mainnet,
  transport: http('https://rpc.example/v2/0123456789abcdef?network=1', {
    retryCount: 0,
    fetchFn: async () => new Response('Internal error', { status: 500 }),
  }),
});
const errorOf = (request: Promise<unknown>) =>
  request.then(
    () => undefined,
    (error: unknown) => error,
  );

describe('normalizeError of an error of viem', () => {
  it.each([
    ['a request', () => client.getBlockNumber()],
    [
      'a read of a contract',
      () =>
        client.readContract({
          address: '0x1111111111111111111111111111111111111111',
          abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
          functionName: 'balanceOf',
          args: ['0x2222222222222222222222222222222222222222'],
        }),
    ],
  ])('names the endpoint of %s by its host', async (_, request) => {
    const error = await errorOf(request());
    expect(String((error as Error).message)).toContain('0123456789abcdef');

    const written = JSON.stringify(normalizeError(error));

    expect(written).toContain('URL: https://rpc.example/***');
    expect(written).not.toMatch(/0123456789abcdef|network=1/);
  });
});
