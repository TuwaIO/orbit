import { describe, expect, it } from 'vitest';

import { normalizeError } from './normalizeError';

describe('normalizeError', () => {
  it('serializes BigInt values inside known error fields so JSON.stringify succeeds', () => {
    const err = Object.assign(new Error('Transaction execution reverted'), {
      code: 4001,
      transaction: {
        value: 1000000000000000000n,
        gas: 21000n,
        to: '0x1111111111111111111111111111111111111111',
      },
      receipt: {
        gasUsed: 21000n,
        blockNumber: 12345678n,
      },
      data: {
        amount: 42n,
      },
    });

    const normalized = normalizeError(err);

    expect(() => JSON.stringify(normalized)).not.toThrow();
    expect(normalized.message).toBe('Transaction execution reverted');
    expect(normalized.raw.transaction).toEqual({
      value: '1000000000000000000',
      gas: '21000',
      to: '0x1111111111111111111111111111111111111111',
    });
    expect(normalized.raw.receipt).toEqual({
      gasUsed: '21000',
      blockNumber: '12345678',
    });
    expect(normalized.raw.data).toEqual({
      amount: '42',
    });
  });

  it('handles circular references inside known error fields without throwing on JSON.stringify', () => {
    const cause: Record<string, unknown> = { code: 4001, reason: 'rejected' };
    cause.self = cause;

    const err = Object.assign(new Error('Circular cause error'), {
      cause,
    });

    const normalized = normalizeError(err);

    expect(() => JSON.stringify(normalized)).not.toThrow();
    const parsed = JSON.parse(JSON.stringify(normalized));
    expect(parsed.raw.cause.code).toBe(4001);
    expect(parsed.raw.cause.self).toBe('[Circular]');
  });

  it('handles self-referencing Error.cause without throwing on JSON.stringify', () => {
    const err = new Error('Self-referencing error') as Error & { cause?: unknown };
    err.cause = err;

    const normalized = normalizeError(err);

    expect(() => JSON.stringify(normalized)).not.toThrow();
    expect(normalized.message).toBe('Self-referencing error');
  });

  it('preserves nested ES2022 Error.cause chains with BigInt values as JSON-safe objects', () => {
    const leaf = Object.assign(new Error('User rejected the request.'), {
      code: 4001,
      value: 500n,
    });
    const middle = new Error('Switch chain failed', { cause: leaf });
    const top = new Error('Transaction aborted', { cause: middle });

    const normalized = normalizeError(top);

    expect(() => JSON.stringify(normalized)).not.toThrow();
    const parsed = JSON.parse(JSON.stringify(normalized));
    expect(parsed.raw.cause.message).toBe('Switch chain failed');
    expect(parsed.raw.cause.cause.message).toBe('User rejected the request.');
    expect(parsed.raw.cause.cause.code).toBe(4001);
    expect(parsed.raw.cause.cause.value).toBe('500');
  });

  it('writes an object out each time it is met, and as circular only inside itself', () => {
    const token: Record<string, unknown> = { symbol: 'USDC', chain: { id: 1 } };
    token.self = token;
    const err = Object.assign(new Error('Transfer failed'), { data: { from: token, to: token, both: [token, token] } });

    const written = { symbol: 'USDC', chain: { id: 1 }, self: '[Circular]' };
    expect(normalizeError(err).raw.data).toEqual({ from: written, to: written, both: [written, written] });
    // The same for errors, whose copies are what the JSON holds
    const cause = new Error('Refused', { cause: err });
    const { raw } = normalizeError(Object.assign(new Error('Both failed', { cause }), { data: [cause, cause] }));
    expect((raw.data as { message: string }[]).map(({ message }) => message)).toEqual(['Refused', 'Refused']);
  });

  it('only names a large object met again, as the ABI in an error of viem and in its cause', () => {
    const abi = Array.from({ length: 60 }, (_, index) => ({ type: 'function', name: `method${index}` }));
    const cause = Object.assign(new Error('Reverted'), { abi });
    const { raw } = normalizeError(Object.assign(new Error('Call failed', { cause }), { abi }));

    // `cause` comes first in the details, and the ABI with it
    expect([raw.abi, (raw.cause as { abi: unknown }).abi]).toEqual(expect.arrayContaining([abi, '[Repeated]']));
  });

  it('stays small for an object whose parts all lead to each other', () => {
    const parts = Array.from({ length: 24 }, (_, index) => ({ index }) as Record<string, unknown>);
    for (const part of parts) part.others = [...parts];

    expect(JSON.stringify(normalizeError({ message: 'Connector failed', parts })).length).toBeLessThan(20_000);
  });

  describe('URLs', () => {
    const URL_WITH_PATH = 'https://rpc.example/v2/0123456789abcdef';
    /** What viem throws when a node answers with an error, as far as `normalizeError` reads it. */
    const httpError = () =>
      Object.assign(
        new Error(`HTTP request failed.\n\nStatus: 500\nURL: ${URL_WITH_PATH}\nDetails: "Internal error"`),
        {
          name: 'HttpRequestError',
          shortMessage: 'HTTP request failed.',
          metaMessages: ['Status: 500', `URL: ${URL_WITH_PATH}`],
          url: URL_WITH_PATH,
        },
      );

    it('names the host of an endpoint alone, wherever the error writes it', () => {
      const { message, raw } = normalizeError(new Error('Read failed', { cause: httpError() }));

      expect(message).toBe('Read failed');
      const written = JSON.stringify(raw);
      expect(written).not.toContain('0123456789abcdef');
      expect(raw.cause).toMatchObject({
        message: 'HTTP request failed.\n\nStatus: 500\nURL: https://rpc.example/***\nDetails: "Internal error"',
        metaMessages: ['Status: 500', 'URL: https://rpc.example/***'],
        url: 'https://rpc.example/***',
      });
      expect((raw.cause as { stack: string }).stack).toContain('URL: https://rpc.example/***');
    });

    it('does the same in the message', () => {
      const text = `fetch of (${URL_WITH_PATH}?network=1), wss://user:pass@ws.example/key and http://localhost:8545 failed.`;
      const written = 'fetch of (https://rpc.example/***), wss://ws.example/*** and http://localhost:8545 failed.';

      expect(normalizeError(text)).toEqual({ message: written, raw: { message: written, originalType: 'string' } });
      expect(normalizeError(new Error(text)).message).toBe(written);
      expect(normalizeError({ message: text }).message).toBe(written);
      expect(normalizeError({ shortMessage: text }).message).toBe(written);
    });

    it('leaves out the user of an address, also of one without a path', () => {
      for (const address of [
        'https://user:pass@rpc.example/',
        'https://user@rpc.example',
        'https://:pass@rpc.example',
      ]) {
        expect(normalizeError(`No answer of ${address}`).message).toBe('No answer of https://rpc.example/***');
      }
      expect(normalizeError('No answer of https://rpc.example/').message).toBe('No answer of https://rpc.example/');
    });

    it('leaves whole what leads somewhere: a page of documentation, a place in a script', () => {
      const docs = 'Docs: https://viem.sh/docs/contract/readContract#args';
      const frame = '    at send (https://app.example/_next/static/chunks/12ab34cd.js:1:23456)';
      const err = Object.assign(new Error(docs), { stack: `Error: ${docs}\n${frame}` });

      const { message, raw } = normalizeError(err);

      expect(message).toBe(docs);
      expect(raw.stack).toBe(`Error: ${docs}\n${frame}`);
    });
  });
});
