# impersonatedHelpers

> `const` **impersonatedHelpers**: `object`

Defined in: utils/impersonatedHelpers.ts:92

Helper utilities for managing impersonated wallet addresses.

## Type Declaration

### getImpersonated

> **getImpersonated**: () => `string` \| `null` \| `undefined`

Retrieves the current impersonated address from `localStorage`.

#### Returns

`string` \| `null` \| `undefined`

The impersonated address, `null` if not set, or `undefined` in SSR context.

#### Example

```typescript
const address = impersonatedHelpers.getImpersonated();
```

### getImpersonatedEvm

> **getImpersonatedEvm**: () => `string` \| `null` \| `undefined`

Retrieves the current EVM impersonated address from `localStorage` only when it is a valid
`0x`-prefixed 20-byte hex address. Rejects Solana or malformed strings by returning `null`.

#### Returns

`string` \| `null` \| `undefined`

The validated EVM address, `null` if unset or invalid, or `undefined` in SSR context.

### getImpersonatedSolana

> **getImpersonatedSolana**: () => `string` \| `null` \| `undefined` = `solanaImpersonatedHelpers.getImpersonated`

Retrieves the current Solana impersonated address if it is a valid 32-byte Base58 public key.

#### Returns

`string` \| `null` \| `undefined`

The validated Solana address, `null` if unset or invalid, or `undefined` in SSR.

### impersonatedAddress

> **impersonatedAddress**: `string`

Currently impersonated address from `localStorage`.
Returns empty string if not set or in SSR context.

### removeAllImpersonated

> **removeAllImpersonated**: () => `void`

Removes both the EVM and Solana impersonated addresses from `localStorage`.

#### Returns

`void`

### removeImpersonated

> **removeImpersonated**: () => `void` \| `undefined`

Removes the EVM impersonated address from `localStorage`.

#### Returns

`void` \| `undefined`

`undefined` in SSR context, `void` in browser.

### removeImpersonatedSolana

> **removeImpersonatedSolana**: () => `void` \| `undefined` = `solanaImpersonatedHelpers.removeImpersonated`

Removes the Solana impersonated address from `localStorage`.

#### Returns

`void` \| `undefined`

### setImpersonated

> **setImpersonated**: (`address`) => `void` \| `undefined`

Stores an EVM impersonated address in `localStorage`.

#### Parameters

##### address

`string`

Ethereum address to impersonate.

#### Returns

`void` \| `undefined`

`undefined` in SSR context, `void` in browser.

#### Example

```typescript
impersonatedHelpers.setImpersonated('0x1234...5678');
```

### setImpersonatedSolana

> **setImpersonatedSolana**: (`address`) => `void` \| `undefined` = `solanaImpersonatedHelpers.setImpersonated`

Validates and stores a Solana Base58 32-byte impersonated address under the dedicated
Solana storage key (`'satellite-connect:impersonatedSolanaAddress'`).

#### Parameters

##### address

`string`

Solana Base58 public key to impersonate.

#### Returns

`void` \| `undefined`

#### Throws

When `address` is not a valid 32-byte Base58 Solana address.

### SOLANA\_STORAGE\_KEY

> **SOLANA\_STORAGE\_KEY**: `string` = `IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY`

Local storage key used for the Solana impersonated address.

### STORAGE\_KEY

> **STORAGE\_KEY**: `string` = `IMPERSONATED_ADDRESS_STORAGE_KEY`

Local storage key used for the EVM impersonated address.

## Remarks

These utilities are used for development, testing, and view-only inspection.
EVM impersonated addresses are stored under `'satellite-connect:impersonatedAddress'`;
Solana impersonated addresses are stored separately under
`'satellite-connect:impersonatedSolanaAddress'` (also exposed via [solanaImpersonatedHelpers](/packages/orbit-core/variables/solanaImpersonatedHelpers.md)).
Functions are safe to use in both browser and SSR environments.
