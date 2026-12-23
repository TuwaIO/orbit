# @tuwaio/orbit-core

`@tuwaio/orbit-core` is the Layer 1 (L1) package of **Orbit Utils**, the Stage 1 primitives layer of the TUWA ecosystem. It defines the chain-agnostic types that the Orbit chain packages and the higher TUWA layers (Satellite Connect, Pulsar) share, and ships small helpers for connector naming, address validation, error normalization and SSR-safe connection persistence.

The package has **zero runtime dependencies** and imports no Web3 SDK, so it runs in any framework, in the browser and on the server.

---

## 🏛️ Core Capabilities

- **Multi-chain primitives:** the `OrbitAdapter` enum (`evm`, `solana`, `starknet`), the `BaseAdapter` contract, `ConnectorType` identifiers such as `"evm:metamask"` or `"solana:phantom"`, and `selectAdapterByKey` to pick the adapter of the active chain.
- **Connector helpers:** `getConnectorTypeFromName`, `getAdapterFromConnectorType`, `formatConnectorName`, `formatConnectorChainId`, `isSolanaChain`, `setChainId` and `getNetworkData`.
- **Solana chain IDs:** `SOLANA_CHAIN_IDS` holds the CAIP-2 chain IDs of mainnet, devnet and testnet, made of the genesis hash as CAIP-30 requires. `getSolanaChainId` and `getSolanaCluster` convert between these IDs and cluster monikers and read every form in use (`devnet`, `solana:devnet`, `solana:mainnet-beta`, the testnet ID from before the testnet genesis reset). `setChainId` and `formatConnectorChainId` return these IDs for Solana.
- **CAIP identifiers:** `toCaip2ChainId` turns EVM chain numbers into `eip155:<number>` and every Solana form into its genesis-hash ID, and `toEvmChainId` reads the number back; `formatCaip10AccountId` and `formatCaip19AssetId` build account and asset IDs (`eip155:8453/erc20:0x…`, `solana:…/token:…`, `…/slip44:501`), and the `parse…` functions read and validate them.
- **Validation and errors:** `isAddress` validates EVM (hex) and Solana (Base58) addresses. `normalizeError` turns any wallet, viem or RPC error into a JSON-serializable `TuwaErrorState` that is safe to persist.
- **Connection persistence:** `lastConnectedConnectorHelpers` and `recentlyConnectedConnectorsListHelpers` keep connection history in `localStorage`, or in `sessionStorage` until the tab closes for a wallet the user did not ask to remember (`{ remember: false }`), and do nothing during SSR.
- **Runtime utilities:** `detectSafeApp` (Safe{Wallet} iframe detection), `waitFor`, `delay`, `filterUniqueByKey`, and `impersonatedHelpers` for development and testing.

---

## 💾 Installation

```bash
pnpm add @tuwaio/orbit-core
```

---

## 🚀 Usage

### Resolving the active adapter

`BaseAdapter` describes what an adapter can do; add a `key` to register it for a chain family:

```typescript
import { type BaseAdapter, OrbitAdapter, selectAdapterByKey } from '@tuwaio/orbit-core';

type ExplorerAdapter = BaseAdapter & { key: OrbitAdapter };

const adapters: ExplorerAdapter[] = [
  { key: OrbitAdapter.EVM, getExplorerUrl: (path) => `https://etherscan.io/${path ?? ''}` },
  { key: OrbitAdapter.SOLANA, getExplorerUrl: (path) => `https://explorer.solana.com/${path ?? ''}` },
];

const solanaAdapter = selectAdapterByKey({ adapterKey: OrbitAdapter.SOLANA, adapter: adapters });
solanaAdapter?.getExplorerUrl('tx/<signature>'); // "https://explorer.solana.com/tx/<signature>"
```

If no adapter matches the key, `selectAdapterByKey` falls back to the first adapter in the array and logs a warning.

### Persisting the last connection

```typescript
import { lastConnectedConnectorHelpers } from '@tuwaio/orbit-core';

lastConnectedConnectorHelpers.setLastConnectedConnector({
  connectorType: 'evm:metamask',
  chainId: 1,
  address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
});

// Returns undefined on the server and when nothing is stored.
const lastConnected = lastConnectedConnectorHelpers.getLastConnectedConnector();
```

### Identifying Solana clusters

```typescript
import { getSolanaChainId, getSolanaCluster } from '@tuwaio/orbit-core';

getSolanaChainId('devnet'); // "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1"
getSolanaChainId('solana:mainnet-beta'); // "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp"
getSolanaCluster('solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1'); // "devnet"
```

Use the CAIP-2 ID wherever a chain is identified: SIWX messages, transaction records, APIs. Use the cluster moniker for RPC URLs and for Wallet Standard calls, which name the cluster `solana:devnet`.

### Normalizing errors

```typescript
import { normalizeError } from '@tuwaio/orbit-core';

declare function sendTransaction(): Promise<void>;

try {
  await sendTransaction();
} catch (error) {
  // `message` prefers viem's `shortMessage`; `raw` is a JSON-safe copy of the error details. A URL in either is cut to
  // its host: `https://rpc.example/***`.
  const { message, raw } = normalizeError(error);
}
```

### Validating addresses

```typescript
import { isAddress } from '@tuwaio/orbit-core';

isAddress('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'); // true (auto-detected as EVM)
isAddress('So11111111111111111111111111111111111111112', 'solana'); // true
```

`isAddress` checks the address format only (the length in hex, or the Base58 alphabet and the 32 bytes of a Solana key); it does not verify EVM checksums.

---

## 🗄️ Browser Storage

The storage helpers write the following keys. Clear them to reset the connection state of a user. In a browser that blocks site data they find nothing saved and write nothing, and a full storage keeps what it had; neither throws:

| Key                                                 | Written by                                         | Where                                                                                                                  |
| --------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `orbit-core:lastConnectedConnector`                 | `lastConnectedConnectorHelpers`                    | `localStorage` for a remembered wallet (the default); `sessionStorage` until the tab closes with `{ remember: false }` |
| `orbit-core:recentlyConnectedConnectorsListHelpers` | `recentlyConnectedConnectorsListHelpers`           | `localStorage` for remembered wallets; `sessionStorage` for the others; reading merges both                            |
| `satellite-connect:impersonatedAddress`             | `impersonatedHelpers`                              | `localStorage`                                                                                                         |
| `satellite-connect:impersonatedSolanaAddress`       | `impersonatedHelpers`, `solanaImpersonatedHelpers` | `localStorage`                                                                                                         |

---

## 📚 API Reference

Every export, with signatures and types generated from the source, is documented at **[orbit.docs.tuwa.io/packages/orbit-core](https://orbit.docs.tuwa.io/packages/orbit-core)**.

## 📄 License

Licensed under the **Apache-2.0 License**. See the [LICENSE](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/LICENSE) file for details.

## Enumerations

- [OrbitAdapter](/packages/orbit-core/enumerations/OrbitAdapter.md)

## Interfaces

- [RecentlyConnectedConnectorData](/packages/orbit-core/interfaces/RecentlyConnectedConnectorData.md)
- [TuwaErrorState](/packages/orbit-core/interfaces/TuwaErrorState.md)

## Type Aliases

- [BaseAdapter](/packages/orbit-core/type-aliases/BaseAdapter.md)
- [Caip10AccountId](/packages/orbit-core/type-aliases/Caip10AccountId.md)
- [Caip19AssetId](/packages/orbit-core/type-aliases/Caip19AssetId.md)
- [Caip2ChainId](/packages/orbit-core/type-aliases/Caip2ChainId.md)
- [ChainIdentifierArray](/packages/orbit-core/type-aliases/ChainIdentifierArray.md)
- [ConnectorType](/packages/orbit-core/type-aliases/ConnectorType.md)
- [LastConnectedConnector](/packages/orbit-core/type-aliases/LastConnectedConnector.md)
- [OrbitGenericAdapter](/packages/orbit-core/type-aliases/OrbitGenericAdapter.md)
- [RecentlyConnectedConnectorsList](/packages/orbit-core/type-aliases/RecentlyConnectedConnectorsList.md)
- [SolanaCluster](/packages/orbit-core/type-aliases/SolanaCluster.md)
- [WalletMemoryOptions](/packages/orbit-core/type-aliases/WalletMemoryOptions.md)

## Variables

- [IMPERSONATED\_ADDRESS\_STORAGE\_KEY](/packages/orbit-core/variables/IMPERSONATED_ADDRESS_STORAGE_KEY.md)
- [IMPERSONATED\_CONNECTOR\_ID](/packages/orbit-core/variables/IMPERSONATED_CONNECTOR_ID.md)
- [IMPERSONATED\_SOLANA\_ADDRESS\_STORAGE\_KEY](/packages/orbit-core/variables/IMPERSONATED_SOLANA_ADDRESS_STORAGE_KEY.md)
- [impersonatedHelpers](/packages/orbit-core/variables/impersonatedHelpers.md)
- [isInSecureIframe](/packages/orbit-core/variables/isInSecureIframe.md)
- [~~isSafeApp~~](/packages/orbit-core/variables/isSafeApp.md)
- [lastConnectedConnectorHelpers](/packages/orbit-core/variables/lastConnectedConnectorHelpers.md)
- [recentlyConnectedConnectorsListHelpers](/packages/orbit-core/variables/recentlyConnectedConnectorsListHelpers.md)
- [SAFE\_CONNECTOR\_ID](/packages/orbit-core/variables/SAFE_CONNECTOR_ID.md)
- [SOLANA\_CHAIN\_IDS](/packages/orbit-core/variables/SOLANA_CHAIN_IDS.md)
- [solanaImpersonatedHelpers](/packages/orbit-core/variables/solanaImpersonatedHelpers.md)

## Functions

- [delay](/packages/orbit-core/functions/delay.md)
- [detectSafeApp](/packages/orbit-core/functions/detectSafeApp.md)
- [errorChain](/packages/orbit-core/functions/errorChain.md)
- [filterUniqueByKey](/packages/orbit-core/functions/filterUniqueByKey.md)
- [formatBaseUnits](/packages/orbit-core/functions/formatBaseUnits.md)
- [formatCaip10AccountId](/packages/orbit-core/functions/formatCaip10AccountId.md)
- [formatCaip19AssetId](/packages/orbit-core/functions/formatCaip19AssetId.md)
- [formatConnectorChainId](/packages/orbit-core/functions/formatConnectorChainId.md)
- [formatConnectorName](/packages/orbit-core/functions/formatConnectorName.md)
- [getAdapterFromConnectorType](/packages/orbit-core/functions/getAdapterFromConnectorType.md)
- [getBrowserStorage](/packages/orbit-core/functions/getBrowserStorage.md)
- [getConnectorTypeFromName](/packages/orbit-core/functions/getConnectorTypeFromName.md)
- [getNetworkData](/packages/orbit-core/functions/getNetworkData.md)
- [getParsedStorageItem](/packages/orbit-core/functions/getParsedStorageItem.md)
- [getSolanaChainId](/packages/orbit-core/functions/getSolanaChainId.md)
- [getSolanaCluster](/packages/orbit-core/functions/getSolanaCluster.md)
- [getWalletFromConnectorType](/packages/orbit-core/functions/getWalletFromConnectorType.md)
- [globalSingleton](/packages/orbit-core/functions/globalSingleton.md)
- [isAddress](/packages/orbit-core/functions/isAddress.md)
- [isEvmAddress](/packages/orbit-core/functions/isEvmAddress.md)
- [isRecord](/packages/orbit-core/functions/isRecord.md)
- [isSameAdapterAddress](/packages/orbit-core/functions/isSameAdapterAddress.md)
- [isSameAddress](/packages/orbit-core/functions/isSameAddress.md)
- [isSolanaAddress](/packages/orbit-core/functions/isSolanaAddress.md)
- [isSolanaChain](/packages/orbit-core/functions/isSolanaChain.md)
- [isUserRejection](/packages/orbit-core/functions/isUserRejection.md)
- [joinUrlPath](/packages/orbit-core/functions/joinUrlPath.md)
- [normalizeAccountAddress](/packages/orbit-core/functions/normalizeAccountAddress.md)
- [normalizeError](/packages/orbit-core/functions/normalizeError.md)
- [parseCaip10AccountId](/packages/orbit-core/functions/parseCaip10AccountId.md)
- [parseCaip19AssetId](/packages/orbit-core/functions/parseCaip19AssetId.md)
- [parseCaip2ChainId](/packages/orbit-core/functions/parseCaip2ChainId.md)
- [readBrowserStorage](/packages/orbit-core/functions/readBrowserStorage.md)
- [safeRemoveItem](/packages/orbit-core/functions/safeRemoveItem.md)
- [safeSetItem](/packages/orbit-core/functions/safeSetItem.md)
- [selectAdapterByKey](/packages/orbit-core/functions/selectAdapterByKey.md)
- [setChainId](/packages/orbit-core/functions/setChainId.md)
- [shortAddress](/packages/orbit-core/functions/shortAddress.md)
- [toCaip2ChainId](/packages/orbit-core/functions/toCaip2ChainId.md)
- [toEvmChainId](/packages/orbit-core/functions/toEvmChainId.md)
- [trimTrailingSlashes](/packages/orbit-core/functions/trimTrailingSlashes.md)
- [waitFor](/packages/orbit-core/functions/waitFor.md)
