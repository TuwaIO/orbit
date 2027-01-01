import { afterEach, describe, expect, it, vi } from 'vitest';

import { detectSafeApp } from './isSafeApp';

type MessageListener = (event: MessageEvent) => void;

function stubIframeWindow(protocol = 'https:') {
  const listeners = new Set<MessageListener>();
  const posted: Array<{ message: { id: number; method: string }; targetOrigin: string }> = [];

  const parent = {
    postMessage: vi.fn((message: { id: number; method: string }, targetOrigin: string) => {
      posted.push({ message, targetOrigin });
    }),
  };

  const mockWindow = {
    parent,
    location: { protocol },
    addEventListener: vi.fn((type: string, listener: MessageListener) => {
      if (type === 'message') listeners.add(listener);
    }),
    removeEventListener: vi.fn((type: string, listener: MessageListener) => {
      if (type === 'message') listeners.delete(listener);
    }),
  };

  vi.stubGlobal('window', mockWindow);

  const dispatchMessage = (event: Partial<MessageEvent>) => {
    for (const listener of [...listeners]) {
      listener(event as MessageEvent);
    }
  };

  return { mockWindow, parent, posted, dispatchMessage };
}

describe('detectSafeApp', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('returns false outside an iframe or on non-HTTPS pages', async () => {
    const topWindow: Record<string, unknown> = { location: { protocol: 'https:' } };
    topWindow.parent = topWindow;
    vi.stubGlobal('window', topWindow);
    await expect(detectSafeApp(10)).resolves.toBe(false);

    stubIframeWindow('http:');
    await expect(detectSafeApp(10)).resolves.toBe(false);
  });

  it('resolves true for a matching response from window.parent over HTTPS', async () => {
    const { parent, posted, dispatchMessage } = stubIframeWindow();
    const pending = detectSafeApp(100);

    expect(posted).toHaveLength(1);
    dispatchMessage({
      source: parent as unknown as MessageEventSource,
      origin: 'https://app.safe.global',
      data: {
        id: posted[0].message.id,
        success: true,
        data: { safeAddress: '0x1111111111111111111111111111111111111111' },
      },
    });

    await expect(pending).resolves.toBe(true);
  });

  it('rejects responses whose event.source is not window.parent', async () => {
    vi.useFakeTimers();
    const { posted, dispatchMessage } = stubIframeWindow();
    const otherWindow = {};

    const pending = detectSafeApp(50);
    dispatchMessage({
      source: otherWindow as unknown as MessageEventSource,
      origin: 'https://app.safe.global',
      data: {
        id: posted[0].message.id,
        data: { safeAddress: '0x1111111111111111111111111111111111111111' },
      },
    });

    await vi.advanceTimersByTimeAsync(50);
    await expect(pending).resolves.toBe(false);
  });

  it('rejects responses from non-HTTPS, opaque, or missing origins', async () => {
    vi.useFakeTimers();
    const { parent, posted, dispatchMessage } = stubIframeWindow();

    const pending = detectSafeApp(50);
    for (const badOrigin of ['http://app.safe.global', 'null', '', 'javascript:alert(1)']) {
      dispatchMessage({
        source: parent as unknown as MessageEventSource,
        origin: badOrigin,
        data: {
          id: posted[0].message.id,
          data: { safeAddress: '0x1111111111111111111111111111111111111111' },
        },
      });
    }

    await vi.advanceTimersByTimeAsync(50);
    await expect(pending).resolves.toBe(false);
  });

  it('rejects responses with a mismatched or missing id, or success: false', async () => {
    vi.useFakeTimers();
    const { parent, posted, dispatchMessage } = stubIframeWindow();

    const pending = detectSafeApp(50);
    const id = posted[0].message.id;
    dispatchMessage({
      source: parent as unknown as MessageEventSource,
      origin: 'https://app.safe.global',
      data: {
        id: id + 1,
        data: { safeAddress: '0x1111111111111111111111111111111111111111' },
      },
    });
    dispatchMessage({
      source: parent as unknown as MessageEventSource,
      origin: 'https://app.safe.global',
      data: {
        method: 'getInfo',
      },
    });
    dispatchMessage({
      source: parent as unknown as MessageEventSource,
      origin: 'https://app.safe.global',
      data: {
        id,
        success: false,
        data: { safeAddress: '0x1111111111111111111111111111111111111111' },
      },
    });

    await vi.advanceTimersByTimeAsync(50);
    await expect(pending).resolves.toBe(false);
  });

  it('resolves false and cleans up listeners when window.parent.postMessage throws synchronously', async () => {
    vi.useFakeTimers();
    const { mockWindow, parent } = stubIframeWindow();
    parent.postMessage.mockImplementation(() => {
      throw new DOMException('Blocked cross-origin frame', 'SecurityError');
    });

    await expect(detectSafeApp(1000)).resolves.toBe(false);
    expect(mockWindow.addEventListener).toHaveBeenCalledTimes(1);
    expect(mockWindow.removeEventListener).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});
