# solanaImpersonatedHelpers

> `const` **solanaImpersonatedHelpers**: `object`

Defined in: [utils/impersonatedHelpers.ts:40](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/impersonatedHelpers.ts#L40)

Helper utilities for managing a Solana view-only impersonated wallet address.

## Type Declaration

### getImpersonated

> **getImpersonated**: () => `string` \| `null` \| `undefined`

Retrieves the current Solana impersonated address from `localStorage` if it is a valid
32-byte Base58 Solana public key.

#### Returns

`string` \| `null` \| `undefined`

The validated Solana address, `null` if unset or invalid, or `undefined` in SSR.

### impersonatedAddress

> **impersonatedAddress**: `string`

Currently stored valid Solana impersonated address from `localStorage`.
Returns an empty string if not set, invalid, or in an SSR context.

### removeImpersonated

> **removeImpersonated**: () => `void`

Removes the Solana impersonated address from `localStorage`.

#### Returns

`void`

`undefined` in SSR or blocked-storage contexts, `void` in the browser.

### setImpersonated

> **setImpersonated**: (`address`) => `void`

Validates and stores a Solana Base58 32-byte address in `localStorage`.

#### Parameters

##### address

`string`

Solana Base58 public key to impersonate.

#### Returns

`void`

`undefined` in SSR or blocked-storage contexts, `void` in the browser.

#### Throws

When `address` is not a valid 32-byte Base58 Solana address.

### STORAGE\_KEY

> **STORAGE\_KEY**: `string` = `IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY`

Local storage key used for the Solana impersonated address.

## Remarks

Stored in `localStorage` under [IMPERSONATED\_SOLANA\_ADDRESS\_STORAGE\_KEY](/packages/orbit-core/variables/IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY.md)
(`'satellite-connect:impersonatedSolanaAddress'`), isolated from EVM impersonation storage.
Validates Base58 32-byte Solana public keys on both write and read so EVM (`0x`) or malformed
strings can never be loaded as a Solana impersonated address. Safe in both browser and SSR
environments.
