# safeRemoveItem()

> **safeRemoveItem**(`storage`, `key`): `void`

Defined in: [utils/browserStorage.ts:57](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/browserStorage.ts#L57)

Removes a key from browser storage without throwing when storage access is denied.

## Parameters

### storage

`Storage` \| `null`

The storage instance (or `null` when unavailable).

### key

`string`

The storage key to remove.

## Returns

`void`
