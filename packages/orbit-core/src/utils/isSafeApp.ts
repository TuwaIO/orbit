function isHttpsOrigin(origin: string): boolean {
  if (typeof origin !== 'string' || !origin || origin === 'null') {
    return false;
  }
  try {
    return new URL(origin).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Checks if the current window is running inside a Safe App iframe
 * by attempting postMessage communication with the parent window.
 * Side effect: posts a `getSafeInfo` message to `window.parent` and listens for the reply until `timeout`.
 *
 * @param timeout - How long to wait for the Safe response, in milliseconds. Defaults to 1000.
 * @returns Promise that resolves to true if running inside Safe Wallet, false otherwise (also on the server,
 * outside an iframe, or when not served over HTTPS)
 */
export async function detectSafeApp(timeout = 1000): Promise<boolean> {
  if (typeof window === 'undefined' || window === window.parent) {
    return false;
  }

  // Must be served over HTTPS
  if (window.location.protocol !== 'https:') {
    return false;
  }

  return new Promise((resolve) => {
    const requestId = Math.trunc(Math.random() * 1000000);

    const timeoutId = setTimeout(() => {
      window.removeEventListener('message', handleMessage);
      resolve(false);
    }, timeout);

    function handleMessage(event: MessageEvent) {
      // Only trust replies from the immediate HTTPS parent window that match our probe request ID
      // so sibling frames, popups, or unsolicited postMessage payloads cannot spoof Safe detection.
      if (event.source !== window.parent || !isHttpsOrigin(event.origin)) {
        return;
      }

      if (!event.data || typeof event.data !== 'object') {
        return;
      }

      const payload = event.data as {
        id?: unknown;
        success?: unknown;
        safeAddress?: unknown;
        method?: unknown;
        data?: { safeAddress?: unknown } | null;
      };

      if (payload.id !== requestId || payload.success === false) {
        return;
      }

      if (
        'safeAddress' in payload ||
        (payload.data && typeof payload.data === 'object' && 'safeAddress' in payload.data) ||
        payload.method === 'getInfo'
      ) {
        clearTimeout(timeoutId);
        window.removeEventListener('message', handleMessage);
        resolve(true);
      }
    }

    window.addEventListener('message', handleMessage);

    try {
      window.parent.postMessage(
        {
          id: requestId,
          method: 'getSafeInfo',
          env: {
            sdkVersion: '1.0.0',
          },
        },
        '*',
      );
    } catch {
      // Clean up the probe listener and timeout if cross-origin framing rejects postMessage synchronously.
      clearTimeout(timeoutId);
      window.removeEventListener('message', handleMessage);
      resolve(false);
    }
  });
}

/**
 * Synchronous check - less reliable but instant
 * Only checks if we're in an HTTPS iframe
 */
export const isInSecureIframe =
  typeof window !== 'undefined' && window !== window.parent && window.location.protocol === 'https:';

/**
 * @deprecated Use detectSafeApp() for accurate detection
 * This synchronous constant only checks if we're in an iframe
 */
export const isSafeApp = isInSecureIframe;
