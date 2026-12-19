# isAddress()

> **isAddress**(`value`, `type?`): `boolean`

Defined in: utils/addressValidation.ts:74

Universal address validation function that supports multiple blockchain formats.

## Parameters

### value

`string`

Address string to validate.

### type?

`"evm"` \| `"solana"` \| `"auto"` = `'auto'`

Optional blockchain type to validate against (`'evm' | 'solana' | 'auto'`).

## Returns

`boolean`

`true` if the address matches the requested blockchain format.
