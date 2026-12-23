import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createRpcOver, URL_REST_MS } from './createRpcOver';

const MAIN = 'https://main.example/';
const SPARE = 'https://spare.example/';
type Answer = number | 'refused' | 'silent';

/** Two endpoints of a cluster, each with what it answers: a slot, or nothing. A silent one takes the request and keeps it. */
function endpoints(answers: Record<string, Answer>) {
  const asked: string[] = [];
  const ended: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input instanceof Request ? input.url : input);
      asked.push(url);
      const answer = answers[url];
      if (answer === 'refused') throw new TypeError('fetch failed');
      if (answer === 'silent') {
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            ended.push(url);
            reject(init.signal?.reason as Error);
          });
        });
      }
      if (answer >= 400) return new Response('too many requests', { status: answer });
      return Response.json({ jsonrpc: '2.0', id: '0', result: answer });
    }),
  );
  return { asked, ended, answers };
}

describe('createRpcOver', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // The fake timers leave this one alone
    vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(new DOMException('No answer in time', 'TimeoutError')), ms);
      return controller.signal;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it.each<[string, Answer]>([
    ['out of its limit', 429],
    ['down', 503],
    ['out of reach', 'refused'],
  ])('reads the next endpoint while the first is %s', async (_name, refusal) => {
    const { asked } = endpoints({ [MAIN]: refusal, [SPARE]: 7 });

    expect(await createRpcOver([MAIN, SPARE]).getSlot().send()).toBe(7n);
    expect(asked).toEqual([MAIN, SPARE]);
  });

  it('leaves an endpoint that failed alone for a while, then reads it first again', async () => {
    const { asked, answers } = endpoints({ [MAIN]: 429, [SPARE]: 7 });
    const rpc = createRpcOver([MAIN, SPARE]);
    await rpc.getSlot().send();
    await rpc.getSlot().send();
    expect(asked).toEqual([MAIN, SPARE, SPARE]);

    answers[MAIN] = 9;
    vi.advanceTimersByTime(URL_REST_MS);
    expect(await rpc.getSlot().send()).toBe(9n);
    expect(asked.at(-1)).toBe(MAIN);
  });

  it('asks every endpoint when all of them have failed, and gives the last error', async () => {
    const { asked, answers } = endpoints({ [MAIN]: 429, [SPARE]: 503 });
    const rpc = createRpcOver([MAIN, SPARE]);
    await expect(rpc.getSlot().send()).rejects.toThrow('503');

    answers[SPARE] = 7;
    expect(await rpc.getSlot().send()).toBe(7n);
    expect(asked).toEqual([MAIN, SPARE, MAIN, SPARE]);
  });

  it('asks no other endpoint once the caller gave up', async () => {
    const controller = new AbortController();
    const { asked } = endpoints({ [MAIN]: 'refused', [SPARE]: 7 });
    controller.abort();

    await expect(createRpcOver([MAIN, SPARE]).getSlot().send({ abortSignal: controller.signal })).rejects.toThrow();
    expect(asked).not.toContain(SPARE);
  });

  // No error ever comes of a request that an endpoint took and forgot: a browser keeps one open for minutes
  it.each([
    ['', undefined],
    [' of a caller that could end the read itself', { abortSignal: new AbortController().signal }],
  ])(
    'asks the next endpoint once the first has been silent for ten seconds, and ends the request%s',
    async (_name, options) => {
      const { asked, ended } = endpoints({ [MAIN]: 'silent', [SPARE]: 7 });
      const read = createRpcOver([MAIN, SPARE]).getSlot().send(options);

      await vi.advanceTimersByTimeAsync(9_999);
      expect(asked).toEqual([MAIN]);
      await vi.advanceTimersByTimeAsync(1);
      expect(await read).toBe(7n);
      expect(asked).toEqual([MAIN, SPARE]);
      expect(ended).toEqual([MAIN]);
    },
  );

  it('leaves a silent endpoint alone for a while, like one that failed', async () => {
    const { asked } = endpoints({ [MAIN]: 'silent', [SPARE]: 7 });
    const rpc = createRpcOver([MAIN, SPARE]);
    const read = rpc.getSlot().send();
    await vi.advanceTimersByTimeAsync(10_000);
    await read;

    expect(await rpc.getSlot().send()).toBe(7n);
    expect(asked).toEqual([MAIN, SPARE, SPARE]);
  });

  it('fails when no endpoint says anything, and does not wait on', async () => {
    const { asked, ended } = endpoints({ [MAIN]: 'silent', [SPARE]: 'silent' });
    let failure: unknown;
    createRpcOver([MAIN, SPARE])
      .getSlot()
      .send()
      .catch((error: unknown) => (failure = error));

    await vi.advanceTimersByTimeAsync(20_000);
    expect(failure).toMatchObject({ name: 'TimeoutError' });
    expect(asked).toEqual([MAIN, SPARE]);
    expect(ended).toEqual([MAIN, SPARE]);
  });

  it('ends a read with its caller, and holds the silence against nobody', async () => {
    const controller = new AbortController();
    const { asked, answers } = endpoints({ [MAIN]: 'silent', [SPARE]: 7 });
    const rpc = createRpcOver([MAIN, SPARE]);
    let failure: unknown;
    rpc
      .getSlot()
      .send({ abortSignal: controller.signal })
      .catch((error: unknown) => (failure = error));
    await vi.advanceTimersByTimeAsync(3_000);
    controller.abort(new Error('the page was left'));
    await vi.advanceTimersByTimeAsync(0);
    expect(failure).toEqual(new Error('the page was left'));

    answers[MAIN] = 9;
    expect(await rpc.getSlot().send()).toBe(9n);
    expect(asked).toEqual([MAIN, MAIN]);
  });

  it('is the plain RPC of its endpoint when there is one', async () => {
    const { asked } = endpoints({ [MAIN]: 429 });

    await expect(createRpcOver([MAIN]).getSlot().send()).rejects.toThrow('429');
    expect(asked).toEqual([MAIN]);
  });

  // With no other to ask, a limit would only cut off a read that takes long, such as all accounts of a program
  it('waits for its only endpoint as long as the caller does', async () => {
    const { ended } = endpoints({ [MAIN]: 'silent' });
    const settled = vi.fn();
    void createRpcOver([MAIN]).getSlot().send().then(settled, settled);

    await vi.advanceTimersByTimeAsync(120_000);
    expect(settled).not.toHaveBeenCalled();
    expect(ended).toEqual([]);
  });
});
