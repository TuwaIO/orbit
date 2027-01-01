# isSolanaAddress()

> **isSolanaAddress**(`value`): `boolean`

Defined in: [utils/addressValidation.ts:56](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/addressValidation.ts#L56)

Check if a string is a valid Solana address (Base58-encoded 32-byte public key).

## Parameters

### value

`string`

Address string to validate.

## Returns

`boolean`

`true` if `value` decodes from Base58 to exactly 32 bytes.
