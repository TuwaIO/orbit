/**
 * Persistence-safe error normalization for Web3 errors.
 * Handles circular references, functions, and non-serializable properties.
 */

/**
 * Normalized error state that is safe for Zustand persistence.
 * - `message`: User-friendly error message for display
 * - `raw`: Error details as JSON-serializable object for debugging/copying
 *
 * A URL in either is cut to its host (see `normalizeError`).
 */
export interface TuwaErrorState {
  message: string;
  raw: Record<string, unknown>;
}

/**
 * Known error fields to extract from Web3 errors (viem, wagmi, wallet providers).
 */
const KNOWN_ERROR_FIELDS = [
  'code',
  'name',
  'shortMessage',
  'details',
  'cause',
  'metaMessages',
  'data',
  'reason',
  'method',
  'transaction',
  'receipt',
  'action',
  'version',
] as const;

/** A URL in a text. A backslash ends it: the text may be a piece of JSON, where one escapes the quote that follows. */
const URL_IN_TEXT = /\b(?:https?|wss?):\/\/[^\s"'<>`\\]+/gi;

/** What closes a sentence or a bracket after a URL and is no part of it. */
const CLOSING = '.,;:!?)]}';

/** The line and the column a stack trace puts after the address of a script. */
const SCRIPT_POSITION = /:\d+:\d+$/;

/**
 * Cuts the URLs of a text to their host. The address of a script with its line and column (a stack trace) and a page of
 * documentation, to which viem links its errors, stay whole.
 */
function withHostsOnly(text: string): string {
  return text.replace(URL_IN_TEXT, (match) => {
    let end = match.length;
    while (end > 0 && CLOSING.includes(match[end - 1])) end -= 1;
    const address = match.slice(0, end);
    const after = match.slice(end);
    if (SCRIPT_POSITION.test(address)) return match;
    try {
      const { protocol, host, pathname, search, hash, username, password } = new URL(address);
      const isHostAlone = pathname === '/' && !hash;
      const isDocumentation = pathname.startsWith('/docs/');
      if (!search && !username && !password && (isHostAlone || isDocumentation)) return match;
      return `${protocol}//${host}/***${after}`;
    } catch {
      return `[URL]${after}`;
    }
  });
}

/** The most objects one may hold, itself included, to be written again where it is met again. */
const MAX_REPEATED_OBJECTS = 50;

/** How many objects a value holds, itself included and each as often as it is met, counted up to `limit`. */
function countObjects(value: unknown, limit: number, around: object[] = []): number {
  if (value === null || typeof value !== 'object' || around.includes(value)) return 0;
  let count = 1;
  for (const inner of Object.values(value instanceof Error ? errorFields(value) : value)) {
    if (count > limit) break;
    count += countObjects(inner, limit - count, [...around, value]);
  }
  return count;
}

/**
 * Creates a JSON replacer that handles circular references and non-serializable values, and cuts URLs to their host.
 *
 * An object is `[Circular]` inside itself only. Met again elsewhere, a small one is written again, and a large one is
 * `[Repeated]`: a whole ABI stands in an error of viem and in each of its causes, and the parts of an object that all
 * lead to each other would never end.
 */
function createSafeReplacer(): (this: unknown, key: string, value: unknown) => unknown {
  const seen = new WeakSet<object>();
  /** The objects around the value, outermost first, each with what is written for it. */
  const around: { met: object; written: object }[] = [];

  return function (this: unknown, _key: string, met: unknown): unknown {
    // Handle primitives
    if (met === null || typeof met !== 'object') {
      // Skip functions and symbols
      if (typeof met === 'function' || typeof met === 'symbol') {
        return undefined;
      }
      // Handle bigint
      if (typeof met === 'bigint') {
        return met.toString();
      }
      return typeof met === 'string' ? withHostsOnly(met) : met;
    }

    // `this` is what holds the value: the objects entered after it have ended
    while (around.length > 0 && around[around.length - 1].written !== this) around.pop();
    if (around.some((outer) => outer.met === met)) {
      return '[Circular]';
    }
    if (seen.has(met) && countObjects(met, MAX_REPEATED_OBJECTS) > MAX_REPEATED_OBJECTS) {
      return '[Repeated]';
    }
    seen.add(met);

    const written = met instanceof Error ? errorFields(met) : met;
    around.push({ met, written });
    return written;
  };
}

/**
 * The fields of an error as a plain object: JSON leaves out its name, its message, its stack and its cause.
 */
function errorFields(error: Error): Record<string, unknown> {
  const fields: Record<string, unknown> = {
    name: error.name,
    message: error.message,
  };

  // Extract stack in development
  if (error.stack) {
    fields.stack = error.stack;
  }

  // Preserve non-enumerable known error fields (such as ES2022 Error.cause) on nested errors
  for (const field of KNOWN_ERROR_FIELDS) {
    if (field in error && !(field in fields)) {
      fields[field] = (error as unknown as Record<string, unknown>)[field];
    }
  }

  // Extract any additional properties
  for (const key of Object.keys(error)) {
    if (!(key in fields)) {
      fields[key] = (error as unknown as Record<string, unknown>)[key];
    }
  }

  return fields;
}

/**
 * Extracts known fields from an error object.
 */
function extractKnownFields(error: unknown): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  if (error && typeof error === 'object') {
    for (const field of KNOWN_ERROR_FIELDS) {
      if (field in error) {
        result[field] = (error as Record<string, unknown>)[field];
      }
    }

    // Always include message if present
    if ('message' in error) {
      result.message = (error as Record<string, unknown>).message;
    }

    // Include stack for debugging
    if ('stack' in error) {
      result.stack = (error as Record<string, unknown>).stack;
    }
  }

  return result;
}

/**
 * Safely serializes an error object to a JSON-serializable format.
 * Handles circular references, functions, and non-serializable values.
 */
function safeSerialize(value: unknown): Record<string, unknown> {
  try {
    const replacer = createSafeReplacer();
    const jsonString = JSON.stringify(value, replacer);
    return JSON.parse(jsonString) as Record<string, unknown>;
  } catch {
    // Fallback if serialization fails
    return { _serializationError: 'Failed to serialize error object' };
  }
}

/**
 * Normalizes any error into a persistence-safe TuwaErrorState.
 *
 * The URLs in the message and in the raw details are cut to their host (`https://rpc.example/***`): viem quotes the
 * endpoint of a failed request in its message, its stack and its cause. The address of a script in a stack trace and a
 * link to a page under `/docs/` stay whole.
 *
 * There an object that holds itself ends in `[Circular]`, and a large one met again is `[Repeated]`.
 *
 * @param error - Any error value (Error, string, object, etc.)
 * @returns TuwaErrorState with user-friendly message and raw details
 *
 * @example
 * ```typescript
 * try {
 *   await sendTransaction();
 * } catch (e) {
 *   const normalized = normalizeError(e);
 *   set({ error: normalized });
 * }
 * ```
 */
export function normalizeError(error: unknown): TuwaErrorState {
  // Handle null/undefined
  if (error == null) {
    return {
      message: 'Unknown error',
      raw: { originalType: 'null' },
    };
  }

  // Handle string errors
  if (typeof error === 'string') {
    const message = withHostsOnly(error);
    return {
      message,
      raw: { message, originalType: 'string' },
    };
  }

  // Handle Error instances
  if (error instanceof Error) {
    // Use shortMessage if available (viem errors), otherwise message
    const message =
      ('shortMessage' in error && typeof error.shortMessage === 'string' ? error.shortMessage : error.message) ||
      'Unknown error';

    // Serialize known fields too so BigInt values, circular references, and nested Error
    // instances in fields like transaction/receipt/cause never crash JSON.stringify or persistence.
    const knownFields = safeSerialize(extractKnownFields(error));
    const fullSerialized = safeSerialize(error);

    return {
      message: withHostsOnly(message),
      raw: {
        ...fullSerialized,
        ...knownFields, // Known fields take precedence
        originalType: error.name || 'Error',
      },
    };
  }

  // Handle plain objects
  if (typeof error === 'object') {
    const message =
      ('message' in error && typeof error.message === 'string'
        ? error.message
        : 'shortMessage' in error && typeof error.shortMessage === 'string'
          ? error.shortMessage
          : 'Unknown error') || 'Unknown error';

    return {
      message: withHostsOnly(message),
      raw: {
        ...safeSerialize(error),
        originalType: 'object',
      },
    };
  }

  // Handle other primitives
  return {
    message: String(error),
    raw: { value: String(error), originalType: typeof error },
  };
}
