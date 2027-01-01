# BaseAdapter

> **BaseAdapter** = `object`

Defined in: [types.ts:105](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L105)

Minimal contract shared by chain adapters: explorer links plus optional name-service lookups.
Combine it with a `key: OrbitAdapter` property to register an adapter for [selectAdapterByKey](/packages/orbit-core/functions/selectAdapterByKey.md).

## Properties

### getAddress?

> `optional` **getAddress?**: (`name`) => `Promise`\<`string` \| `null`\>

Defined in: [types.ts:119](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L119)

Optional method to resolve names to addresses

#### Parameters

##### name

`string`

#### Returns

`Promise`\<`string` \| `null`\>

***

### getAvatar?

> `optional` **getAvatar?**: (`name`) => `Promise`\<`string` \| `null`\>

Defined in: [types.ts:116](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L116)

Optional method to get avatar for resolved names

#### Parameters

##### name

`string`

#### Returns

`Promise`\<`string` \| `null`\>

***

### getExplorerUrl

> **getExplorerUrl**: (`url?`, `chainId?`) => `string` \| `undefined`

Defined in: [types.ts:110](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L110)

Generates blockchain explorer URL

#### Parameters

##### url?

`string`

##### chainId?

`string` \| `number`

#### Returns

`string` \| `undefined`

Explorer URL or undefined if not available

***

### getName?

> `optional` **getName?**: (`address`) => `Promise`\<`string` \| `null`\>

Defined in: [types.ts:113](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L113)

Optional method to resolve ENS-like names

#### Parameters

##### address

`string`

#### Returns

`Promise`\<`string` \| `null`\>
