# selectAdapterByKey()

> **selectAdapterByKey**\<`A`\>(`options`): `A` \| `undefined`

Defined in: [utils/selectAdapterByKey.ts:37](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/selectAdapterByKey.ts#L37)

Selects the adapter of a chain family from one adapter or a list of them.

## Type Parameters

### A

`A` *extends* `object`

Type extending basic adapter interface with a key property

## Parameters

### options

`object` & [`OrbitGenericAdapter`](/packages/orbit-core/type-aliases/OrbitGenericAdapter.md)\<`A`\>

Selection configuration object

## Returns

`A` \| `undefined`

The adapter of that family, or `undefined` where there is none: the adapter of another family is never given
in its place, also when it is the only one. Without `adapterKey`, the adapter when it is the only one, otherwise
`undefined`.

## Remarks

Logs a warning where no adapter is found, and an error where none was given.

## Example

```typescript
const adapter = [
  { key: OrbitAdapter.SOLANA, connect: async () => {...} },
  { key: OrbitAdapter.EVM, connect: async () => {...} }
];

selectAdapterByKey({ adapterKey: OrbitAdapter.EVM, adapter }); // the EVM adapter
selectAdapterByKey({ adapterKey: OrbitAdapter.EVM, adapter: adapter[0] }); // undefined: it is the Solana one
```
