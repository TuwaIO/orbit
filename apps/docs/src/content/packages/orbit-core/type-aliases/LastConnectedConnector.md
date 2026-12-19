# LastConnectedConnector

> **LastConnectedConnector** = `object`

Defined in: utils/lastConnectedConnectorHelpers.ts:8

Connection data persisted by [lastConnectedConnectorHelpers](/packages/orbit-core/variables/lastConnectedConnectorHelpers.md).

## Properties

### address?

> `optional` **address?**: `string`

Defined in: utils/lastConnectedConnectorHelpers.ts:14

Connected wallet address, if known.

***

### chainId

> **chainId**: `number` \| `string`

Defined in: utils/lastConnectedConnectorHelpers.ts:12

Chain the wallet was connected to (numeric EVM chain ID or Solana chain identifier).

***

### connectorType

> **connectorType**: [`ConnectorType`](/packages/orbit-core/type-aliases/ConnectorType.md)

Defined in: utils/lastConnectedConnectorHelpers.ts:10

Connector identifier, e.g. "evm:metamask".
