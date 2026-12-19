const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const BASE58_CHAR_VALUES = new Map<string, number>(Array.from(BASE58_ALPHABET, (char, index) => [char, index]));
const SOLANA_PUBLIC_KEY_BYTE_LENGTH = 32;

/**
 * Decodes a Base58 string and returns its raw byte length, or `-1` when an invalid character is encountered.
 */
function getBase58DecodedByteLength(value: string): number {
  let leadingZeros = 0;
  while (leadingZeros < value.length && value[leadingZeros] === '1') {
    leadingZeros += 1;
  }

  const bytes: number[] = [];
  for (let i = leadingZeros; i < value.length; i += 1) {
    const digit = BASE58_CHAR_VALUES.get(value[i]);
    if (digit === undefined) {
      return -1;
    }

    let carry = digit;
    for (let j = 0; j < bytes.length; j += 1) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }

    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }

  return leadingZeros + bytes.length;
}

/**
 * Check if a string is a valid Ethereum address (20-byte `0x`-prefixed hex).
 *
 * @param value - Address string to validate.
 * @returns `true` if `value` is a valid EVM address.
 */
export function isEvmAddress(value: string): boolean {
  if (typeof value !== 'string') {
    return false;
  }
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

/**
 * Check if a string is a valid Solana address (Base58-encoded 32-byte public key).
 *
 * @param value - Address string to validate.
 * @returns `true` if `value` decodes from Base58 to exactly 32 bytes.
 */
export function isSolanaAddress(value: string): boolean {
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  if (trimmed.length < 32 || trimmed.length > 44) {
    return false;
  }
  return getBase58DecodedByteLength(trimmed) === SOLANA_PUBLIC_KEY_BYTE_LENGTH;
}

/**
 * Universal address validation function that supports multiple blockchain formats.
 *
 * @param value - Address string to validate.
 * @param type - Optional blockchain type to validate against (`'evm' | 'solana' | 'auto'`).
 * @returns `true` if the address matches the requested blockchain format.
 */
export function isAddress(value: string, type: 'evm' | 'solana' | 'auto' = 'auto'): boolean {
  if (typeof value !== 'string' || !value) {
    return false;
  }

  const trimmedValue = value.trim();

  switch (type) {
    case 'evm':
      return isEvmAddress(trimmedValue);
    case 'solana':
      return isSolanaAddress(trimmedValue);
    case 'auto':
    default:
      // Try EVM first (more common), then Solana
      return isEvmAddress(trimmedValue) || isSolanaAddress(trimmedValue);
  }
}
