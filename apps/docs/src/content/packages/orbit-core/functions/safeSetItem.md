# safeSetItem()

> **safeSetItem**(`storage`, `key`, `value`): `void`

Defined in: [utils/browserStorage.ts:42](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/browserStorage.ts#L42)

Writes a value to browser storage without throwing when storage is full or restricted.

## Parameters

### storage

`Storage` \| `null`

The storage instance (or `null` when unavailable).

### key

`string`

The storage key.

### value

`string`

The string value to store.

## Returns

`void`
