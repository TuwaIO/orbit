import { describe, expect, it } from 'vitest';

import { isUserRejection } from '../index';
import { normalizeError } from './normalizeError';

describe('isUserRejection', () => {
  it('detects EIP-1193 numeric 4001 and string "4001" codes on plain objects and Errors', () => {
    expect(isUserRejection({ code: 4001 })).toBe(true);
    expect(isUserRejection({ code: '4001' })).toBe(true);
    expect(isUserRejection(Object.assign(new Error('Rejected'), { code: 4001 }))).toBe(true);
    expect(isUserRejection(Object.assign(new Error('Rejected'), { code: '4001' }))).toBe(true);
    expect(isUserRejection(new Error('Request failed', { cause: { code: 4001 } }))).toBe(true);
  });

  it('detects direct and deeply nested UserRejectedRequestError instances', () => {
    const directViemLike = Object.assign(new Error('User rejected the request.'), {
      name: 'UserRejectedRequestError',
      shortMessage: 'User rejected the request.',
    });
    expect(isUserRejection(directViemLike)).toBe(true);

    const minimalNamed = Object.assign(new Error('x'), {
      name: 'UserRejectedRequestError',
    });
    expect(isUserRejection(minimalNamed)).toBe(true);

    const depth2 = new Error('Top level failure', {
      cause: Object.assign(new Error('Switch chain failed', { cause: directViemLike }), {
        name: 'SwitchChainError',
      }),
    });
    expect(isUserRejection(depth2)).toBe(true);
  });

  it('detects ACTION_REJECTED, WalletConnect v2 (5000 / Request was rejected), Ledger (27013 / 0x6985), Safe, and Solana Approval Denied', () => {
    // ACTION_REJECTED
    expect(isUserRejection(Object.assign(new Error('Action rejected'), { code: 'ACTION_REJECTED' }))).toBe(true);

    // WalletConnect v2
    expect(isUserRejection({ code: 5000, message: 'User rejected.' })).toBe(true);
    expect(isUserRejection({ code: '5000' })).toBe(true);
    expect(isUserRejection(new Error('Request was rejected'))).toBe(true);

    // Ledger
    expect(isUserRejection({ code: 27013 })).toBe(true);
    expect(isUserRejection({ statusCode: 27013 })).toBe(true);
    expect(isUserRejection({ code: '27013' })).toBe(true);
    expect(isUserRejection({ code: '0x6985' })).toBe(true);
    expect(isUserRejection(new Error('Ledger device: Condition of use not satisfied (denied by the user?)'))).toBe(
      true,
    );

    // Safe
    expect(isUserRejection(new Error('Transaction was rejected'))).toBe(true);
    expect(isUserRejection(new Error('User rejected transaction'))).toBe(true);

    // Solana / Wallet Standard
    expect(isUserRejection(new Error('Approval Denied'))).toBe(true);
    expect(isUserRejection(new Error('Wallet error', { cause: new Error('Approval Denied') }))).toBe(true);
  });

  it('detects declined, cancelled, canceled, refused, MetaMask signature denial, shortMessage, and multiline messages', () => {
    expect(isUserRejection(new Error('User declined the request'))).toBe(true);
    expect(isUserRejection(new Error('User cancelled'))).toBe(true);
    expect(isUserRejection(new Error('User canceled'))).toBe(true);
    expect(isUserRejection(new Error('User refused to sign'))).toBe(true);
    expect(isUserRejection(new Error('Transaction rejected by user'))).toBe(true);
    expect(isUserRejection(new Error('MetaMask: Denied message signature'))).toBe(true);
    expect(isUserRejection(new Error('Wallet error', { cause: new Error('User rejected the request.') }))).toBe(true);
    expect(
      isUserRejection(
        Object.assign(new Error('generic'), {
          shortMessage: 'User rejected the request.',
        }),
      ),
    ).toBe(true);
    expect(isUserRejection(new Error('RPC failed\nUser rejected the request.'))).toBe(true);
    expect(isUserRejection('User rejected the request.')).toBe(true);
  });

  it('detects rejections inside normalized TuwaErrorState objects including nested raw.cause.cause', () => {
    const normalizedPlain = normalizeError({ code: 4001, message: 'Rejected' });
    expect(isUserRejection(normalizedPlain)).toBe(true);

    const leaf = Object.assign(new Error('x'), { name: 'UserRejectedRequestError', code: 4001 });
    const mid = new Error('SwitchChainError', { cause: leaf });
    const top = new Error('Top', { cause: mid });
    const normalizedNested = normalizeError(top);
    expect(isUserRejection(normalizedNested)).toBe(true);
  });

  it('handles circular cause chains safely without infinite recursion', () => {
    const cyclicNonRejection: Record<string, unknown> = { message: 'Network loop' };
    cyclicNonRejection.cause = cyclicNonRejection;
    expect(isUserRejection(cyclicNonRejection)).toBe(false);

    const nodeA: Record<string, unknown> = { message: 'Outer' };
    const nodeB: Record<string, unknown> = { code: 4001, cause: nodeA };
    nodeA.cause = nodeB;
    expect(isUserRejection(nodeA)).toBe(true);
  });

  it('returns false for non-rejection errors and empty inputs', () => {
    expect(isUserRejection(null)).toBe(false);
    expect(isUserRejection(undefined)).toBe(false);
    expect(isUserRejection('')).toBe(false);
    expect(isUserRejection(0)).toBe(false);
    expect(isUserRejection({})).toBe(false);
    expect(isUserRejection(new Error('Insufficient funds for gas'))).toBe(false);
    expect(isUserRejection(new Error('Execution reverted'))).toBe(false);
    expect(isUserRejection(new Error('RPC timeout'))).toBe(false);
    expect(isUserRejection({ code: -32603, message: 'Internal JSON-RPC error' })).toBe(false);
    expect(isUserRejection({ code: 4902, message: 'Unrecognized chain ID' })).toBe(false);
    expect(isUserRejection(new Error('Request rejected by server: 500'))).toBe(false);
  });

  // A node, a bundler and a sequencer "reject" transactions too. Read as the refusal of the user, such an answer is
  // hidden from them: the button of a transaction stays silent and the page says "you declined it in the wallet"
  it.each([
    [
      'ERC-4337 -32500',
      { code: -32500, message: "transaction rejected by entryPoint's simulateValidation, AA21 didn't pay prefund" },
    ],
    ['ERC-4337 -32501', { code: -32501, message: "transaction rejected by paymaster's validatePaymasterUserOp" }],
    ['EIP-1474 -32003', { code: -32003, message: 'Transaction rejected' }],
    ['EIP-1474 -32003 with "was"', { code: -32003, message: 'transaction was rejected' }],
    ['a sequencer', new Error('Transaction rejected by the sequencer: nonce too low')],
    ['a node over its limit', new Error('Request was rejected: too many requests')],
    ['a contract that guards approvals', new Error('execution reverted: approval denied for this spender')],
    ['a relay that numbers its answers', { statusCode: 5000, message: 'Internal error' }],
  ])('is no refusal of the user: %s', (_, error) => {
    expect(isUserRejection(error)).toBe(false);
    expect(isUserRejection(new Error('Sending the transaction failed', { cause: error }))).toBe(false);
    expect(isUserRejection(normalizeError(error))).toBe(false);
  });

  it('reads "rejected" of a node as such wherever its code stands in the chain', () => {
    // viem repeats the words of the node in `details` of the outer error, which has no code of its own
    const outer = Object.assign(new Error('Transaction creation failed.'), {
      details: 'Transaction rejected',
      cause: { code: -32003, message: 'Transaction rejected' },
    });
    expect(isUserRejection(outer)).toBe(false);
  });

  it('takes the short words of a wallet for a refusal when they are the whole message', () => {
    expect(isUserRejection(new Error('Transaction rejected'))).toBe(true);
    expect(isUserRejection(new Error('Transaction was rejected.'))).toBe(true);
    expect(isUserRejection(new Error('Request was rejected'))).toBe(true);
    expect(isUserRejection(new Error('Approval Denied'))).toBe(true);
    // viem gives an error of a wallet without a code the code -1: this is no answer of a node
    const safe = Object.assign(new Error('An unknown RPC error occurred.'), {
      details: 'Transaction was rejected',
      cause: { code: -1, message: 'Transaction was rejected' },
    });
    expect(isUserRejection(safe)).toBe(true);
  });

  it.each([
    'Request rejected',
    'Request denied',
    'Request declined.',
    'request was cancelled',
    'Request canceled',
    'Transaction denied',
    'Transaction declined',
    'Transaction was cancelled',
    'Transaction canceled',
  ])('knows the short words of wallets, and those of nodes from them: %s', (words) => {
    expect(isUserRejection(new Error(words))).toBe(true);
    expect(isUserRejection(normalizeError(new Error(words)))).toBe(true);
    expect(isUserRejection({ code: -32000, message: words })).toBe(false);
    expect(isUserRejection(new Error(`${words}: too many requests`))).toBe(false);
  });

  it('takes the short words for a refusal in any text of an error, but not at the end of a longer one', () => {
    for (const field of ['message', 'shortMessage', 'details', 'reason']) {
      expect(isUserRejection({ [field]: 'Request rejected' }), field).toBe(true);
      expect(isUserRejection({ [field]: 'execution reverted: approval denied' }), field).toBe(false);
    }
  });

  it('knows the codes of a node from one end of their range to the other, as a number or a text', () => {
    const says = (code: unknown) => isUserRejection({ code, message: 'Transaction rejected' });
    for (const code of [-32768, -32700, -32603, -32000]) {
      expect([says(code), says(String(code))], String(code)).toEqual([false, false]);
    }
    // Beside the range, and the -1 of viem, which means "no code"
    for (const code of [-32769, -31999, -1]) expect(says(code), String(code)).toBe(true);
  });

  it('knows the networks and methods of WalletConnect the user did not allow', () => {
    expect(isUserRejection({ code: 5001, message: 'User disapproved requested chains' })).toBe(true);
    expect(isUserRejection(new Error('User disapproved requested json-rpc methods'))).toBe(true);
  });

  it('takes a refusal that names the user, also when the wallet answers with a code of a node', () => {
    expect(isUserRejection({ code: -32603, message: 'User rejected the request.' })).toBe(true);
    expect(isUserRejection({ code: -32000, message: 'transaction rejected by the user' })).toBe(true);
  });
});
