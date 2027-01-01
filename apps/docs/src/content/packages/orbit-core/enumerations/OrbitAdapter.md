# OrbitAdapter

Defined in: [types.ts:35](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L35)

Defines the supported blockchain adapters in the Orbit system.
Each adapter corresponds to a specific blockchain architecture and implements
the necessary interfaces for that chain's functionality.

New members come in minor versions: keep a default branch.

## Example

```typescript
// Using adapter types in configuration
const config = {
  chainType: OrbitAdapter.EVM,
  // other configuration...
};

// Checking adapter compatibility
if (chainType === OrbitAdapter.SOLANA) {
  // Solana-specific logic
}
```

## Enumeration Members

### EVM

> **EVM**: `"evm"`

Defined in: [types.ts:45](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L45)

For Ethereum Virtual Machine (EVM) compatible chains.
Supports networks like:
- Ethereum Mainnet
- Polygon
- Binance Smart Chain
- Avalanche
- Other EVM-compatible L1/L2 chains

***

### SOLANA

> **SOLANA**: `"solana"`

Defined in: [types.ts:54](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L54)

For the Solana blockchain.
Supports:
- Solana Mainnet
- Devnet
- Testnet

***

### Starknet

> **Starknet**: `"starknet"`

Defined in: [types.ts:62](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/types.ts#L62)

**`Experimental`**

For the Starknet L2 network. Reserved: no package implements it yet, and until one does it may be renamed or
removed in a minor version.
