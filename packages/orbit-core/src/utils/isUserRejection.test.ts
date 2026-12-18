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
});
