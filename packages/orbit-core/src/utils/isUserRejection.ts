const MAX_CAUSE_DEPTH = 16;

const NUMERIC_REJECTION_CODES = new Set<number>([
  4001, // EIP-1193 user rejected request
  5000, // WalletConnect v2 user rejected
  27013, // Ledger 0x6985 conditions of use not satisfied (user denied)
]);

const STRING_REJECTION_CODES = new Set<string>(['4001', '5000', '27013', '0X6985', 'ACTION_REJECTED', 'USER_REJECTED']);

const REJECTION_ERROR_NAMES = new Set<string>(['UserRejectedRequestError', 'UserRejectedError']);

const USER_REJECTION_PATTERNS: readonly RegExp[] = [
  /\buser\s+(?:rejected|denied|declined|cancell?ed|refused)\b/i,
  /\b(?:rejected|denied|declined|cancell?ed|refused)\s+by\s+(?:the\s+)?user\b/i,
  /\bapproval\s+denied\b/i,
  /\brequest\s+was\s+rejected\b/i,
  /\btransaction\s+(?:was\s+)?rejected\b/i,
  /\bdenied\s+(?:message|transaction)\s+signature\b/i,
  /\bconditions?\s+of\s+use\s+not\s+satisfied\b/i,
  /\baction_rejected\b/i,
];

function matchesRejectionCode(value: unknown): boolean {
  if (typeof value === 'number') {
    return NUMERIC_REJECTION_CODES.has(value);
  }
  if (typeof value === 'string') {
    return STRING_REJECTION_CODES.has(value.trim().toUpperCase());
  }
  return false;
}

function matchesRejectionText(value: unknown): boolean {
  if (typeof value !== 'string' || value.length === 0) return false;
  return USER_REJECTION_PATTERNS.some((pattern) => pattern.test(value));
}

function isRejectionNode(node: unknown): boolean {
  if (typeof node === 'string') {
    return matchesRejectionText(node);
  }
  if (typeof node !== 'object' || node === null) {
    return false;
  }

  const record = node as Record<string, unknown>;

  if (matchesRejectionCode(record.code) || matchesRejectionCode(record.statusCode)) {
    return true;
  }

  if (
    (typeof record.name === 'string' && REJECTION_ERROR_NAMES.has(record.name)) ||
    (typeof record.originalType === 'string' && REJECTION_ERROR_NAMES.has(record.originalType))
  ) {
    return true;
  }

  return (
    matchesRejectionText(record.message) ||
    matchesRejectionText(record.shortMessage) ||
    matchesRejectionText(record.details) ||
    matchesRejectionText(record.reason)
  );
}

/**
 * Determines whether an error represents an explicit user rejection or cancellation in a wallet prompt.
 *
 * Walks nested `cause`, normalized `TuwaErrorState.raw`, and RPC `error` wrappers up to a bounded depth
 * with a cycle guard so circular error graphs never loop infinitely. Covers EIP-1193 (`4001`),
 * WalletConnect v2 (`5000` / `"Request was rejected"`), Ledger (`27013` / `0x6985`), Safe, Solana Wallet
 * Standard (`"Approval Denied"`), `UserRejectedRequestError`, `ACTION_REJECTED`, and common wallet phrasing.
 *
 * @param error - Any thrown error, provider object, or normalized `TuwaErrorState`.
 * @returns `true` if the error indicates that the user declined or cancelled the wallet request.
 */
export function isUserRejection(error: unknown): boolean {
  if (error === null || error === undefined) {
    return false;
  }

  // Track visited objects with a Set to guard against circular cause/raw references.
  const visited = new Set<unknown>();
  const queue: Array<{ node: unknown; depth: number }> = [{ node: error, depth: 0 }];

  while (queue.length > 0) {
    const entry = queue.shift();
    if (!entry) continue;

    const { node, depth } = entry;
    if (node === null || node === undefined || depth > MAX_CAUSE_DEPTH) {
      continue;
    }

    if (typeof node === 'object') {
      if (visited.has(node)) {
        continue;
      }
      visited.add(node);
    }

    if (isRejectionNode(node)) {
      return true;
    }

    if (typeof node === 'object') {
      const record = node as Record<string, unknown>;
      const nextDepth = depth + 1;
      if (record.cause !== undefined) {
        queue.push({ node: record.cause, depth: nextDepth });
      }
      if (record.raw !== undefined) {
        queue.push({ node: record.raw, depth: nextDepth });
      }
      if (record.error !== undefined) {
        queue.push({ node: record.error, depth: nextDepth });
      }
    }
  }

  return false;
}
