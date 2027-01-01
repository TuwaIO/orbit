# getAdapterFromConnectorType()

> **getAdapterFromConnectorType**(`connectorType`): [`OrbitAdapter`](/packages/orbit-core/enumerations/OrbitAdapter.md)

Defined in: [utils/getAdapterFromConnectorType.ts:22](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/getAdapterFromConnectorType.ts#L22)

Extracts the adapter type from a connector type string: the part before the colon, as it stands.

## Parameters

### connectorType

`` `evm:${string}` `` \| `` `solana:${string}` `` \| `` `starknet:${string}` ``

Connector type in format "orbit-adapter:connector" (e.g. "evm:metamask", "solana:phantom")

## Returns

[`OrbitAdapter`](/packages/orbit-core/enumerations/OrbitAdapter.md)

The [OrbitAdapter](/packages/orbit-core/enumerations/OrbitAdapter.md) the connector type begins with

## Example

```typescript
// Returns OrbitAdapter.EVM
getAdapterFromConnectorType('evm:metamask');

// Returns OrbitAdapter.SOLANA
getAdapterFromConnectorType('solana:phantom');
```

## Remarks

Nothing is checked: a string that names another family gives that name, which no adapter answers to
([selectAdapterByKey](/packages/orbit-core/functions/selectAdapterByKey.md)). Only without a connector type, as in a record saved without one, the answer is EVM.
