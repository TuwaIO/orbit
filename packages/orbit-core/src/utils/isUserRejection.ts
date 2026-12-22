const MAX_CAUSE_DEPTH = 16;

const NUMERIC_REJECTION_CODES = new Set<number>([
  4001, // EIP-1193 user rejected request
  5000, // WalletConnect v2 user rejected
  27013, // Ledger 0x6985 conditions of use not satisfied (user denied)
]);

const STRING_REJECTION_CODES = new Set<string>(['4001', '5000', '27013', '0X6985', 'ACTION_REJECTED', 'USER_REJECTED']);

const REJECTION_ERROR_NAMES = new Set<string>(['UserRejectedRequestError', 'UserRejectedError']);

/** Ledger answers a refusal on the device with this status word (0x6985), in `statusCode` and not in `code`. */
const LEDGER_REFUSED_STATUS = 27013;

/** Words that name the user, or that only a wallet says: a refusal wherever they stand in the text. */
const USER_REJECTION_PATTERNS: readonly RegExp[] = [
  /\buser\s+(?:rejected|denied|declined|cancell?ed|refused|disapproved)\b/i,
  /\b(?:rejected|denied|declined|cancell?ed|refused)\s+by\s+(?:the\s+)?user\b/i,
  /\bdenied\s+(?:message|transaction)\s+signature\b/i,
  /\bconditions?\s+of\s+use\s+not\s+satisfied\b/i,
  /\baction_rejected\b/i,
];

/**
 * The short words of Safe, WalletConnect and Solana wallets, which name no user. Nodes, bundlers and sequencers reject
 * transactions and requests too ("transaction rejected by paymaster's validatePaymasterUserOp", "Transaction rejected"
 * with the code -32003), so these words are a refusal of the user only as the whole message, and only when no part of
 * the error carries a code of a node.
 */
const SHORT_WALLET_REFUSAL =
  /^\s*(?:approval\s+denied|(?:request|transaction)\s+(?:was\s+)?(?:rejected|denied|declined|cancell?ed))\s*[.!]?\s*$/i;

/** The codes JSON-RPC reserves for servers, ERC-4337 bundlers included. The -1 of viem is none: it means "no code". */
const NODE_CODE_MIN = -32768;
const NODE_CODE_MAX = -32000;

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

/** The texts of one part of an error: the part itself when it is a string, or its fields that hold words. */
function textsOf(node: unknown): unknown[] {
  if (typeof node !== 'object' || node === null) return [node];
  const { message, shortMessage, details, reason } = node as Record<string, unknown>;
  return [message, shortMessage, details, reason];
}

function saysShortRefusal(node: unknown): boolean {
  return textsOf(node).some((text) => typeof text === 'string' && SHORT_WALLET_REFUSAL.test(text));
}

function isAnswerOfNode(node: unknown): boolean {
  if (typeof node !== 'object' || node === null) return false;
  const code = Number((node as Record<string, unknown>).code);
  return code >= NODE_CODE_MIN && code <= NODE_CODE_MAX;
}

function isRejectionNode(node: unknown): boolean {
  if (typeof node === 'string') {
    return matchesRejectionText(node);
  }
  if (typeof node !== 'object' || node === null) {
    return false;
  }

  const record = node as Record<string, unknown>;

  if (matchesRejectionCode(record.code) || record.statusCode === LEDGER_REFUSED_STATUS) {
    return true;
  }

  if (
    (typeof record.name === 'string' && REJECTION_ERROR_NAMES.has(record.name)) ||
    (typeof record.originalType === 'string' && REJECTION_ERROR_NAMES.has(record.originalType))
  ) {
    return true;
  }

  return textsOf(record).some(matchesRejectionText);
}

/**
 * Determines whether an error represents an explicit user rejection or cancellation in a wallet prompt.
 *
 * Walks nested `cause`, normalized `TuwaErrorState.raw`, and RPC `error` wrappers up to a bounded depth
 * with a cycle guard so circular error graphs never loop infinitely. Covers EIP-1193 (`4001`),
 * WalletConnect v2 (`5000` / `"Request was rejected"`), Ledger (`27013` / `0x6985`), Safe, Solana Wallet
 * Standard (`"Approval Denied"`), `UserRejectedRequestError`, `ACTION_REJECTED`, and common wallet phrasing.
 *
 * Nodes, bundlers and sequencers reject transactions too. Words that do not name the user ("Transaction was rejected",
 * "Request was rejected", "Approval Denied") count only as the whole message, and not when a part of the error carries
 * a JSON-RPC server code (-32768 to -32000): such an answer has a reason the user should see.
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
  let shortRefusal = false;
  let answerOfNode = false;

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
    shortRefusal ||= saysShortRefusal(node);
    answerOfNode ||= isAnswerOfNode(node);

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

  return shortRefusal && !answerOfNode;
}
