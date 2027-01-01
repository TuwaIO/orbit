import { isUserRejection } from '@tuwaio/orbit-core';
import { createWalletClient, custom, http, type Transport } from 'viem';
import { mainnet } from 'viem/chains';
import { afterEach, describe, expect, it, vi } from 'vitest';

const ACCOUNT = '0x00000000000000000000000000000000000000aa';

/** The error viem throws for a transaction whose wallet or node gives this answer. */
async function errorOfSending(transport: Transport): Promise<unknown> {
  const client = createWalletClient({ account: ACCOUNT, chain: mainnet, transport });
  return client
    .sendTransaction({ to: ACCOUNT, value: 1n, gas: 21_000n, maxFeePerGas: 1n, maxPriorityFeePerGas: 1n, nonce: 0 })
    .then(
      () => expect.unreachable('the transaction was refused'),
      (error: unknown) => error,
    );
}

const wallet = (answer: unknown): Transport =>
  custom({
    request: async ({ method }: { method: string }) => {
      if (method === 'eth_chainId') return '0x1';
      throw answer;
    },
  });

// The package has the check, viem has the errors: what viem makes of an answer decides whether the user reads why their
// transaction failed, so these are errors viem built, not copies of them
describe('isUserRejection on the errors of viem', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['a refusal in MetaMask', { code: 4001, message: 'MetaMask Tx Signature: User denied transaction signature.' }],
    ['a refusal over WalletConnect', { code: 5000, message: 'User rejected.' }],
    ['a refusal in Safe, which has no code', new Error('Transaction was rejected')],
  ])('is a refusal of the user: %s', async (_, answer) => {
    expect(isUserRejection(await errorOfSending(wallet(answer)))).toBe(true);
  });

  it.each([
    ['a node', { code: -32003, message: 'Transaction rejected' }],
    ['a bundler', { code: -32501, message: "transaction rejected by paymaster's validatePaymasterUserOp" }],
    ['a sequencer', { code: -32000, message: 'Transaction rejected by the sequencer: nonce too low' }],
    ['a wallet that passes on the limit of its node', new Error('Request was rejected: too many requests')],
  ])('is no refusal of the user: %s', async (_, answer) => {
    expect(isUserRejection(await errorOfSending(wallet(answer)))).toBe(false);
  });

  it('is no refusal of the user: a node over HTTP', async () => {
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      const { id, method } = JSON.parse(String(init.body)) as { id: number; method: string };
      const body =
        method === 'eth_chainId'
          ? { jsonrpc: '2.0', id, result: '0x1' }
          : { jsonrpc: '2.0', id, error: { code: -32003, message: 'transaction rejected' } };
      return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });
    });
    expect(isUserRejection(await errorOfSending(http('https://node.example', { retryCount: 0 })))).toBe(false);
  });
});
