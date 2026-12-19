# getSolanaClusters()

> **getSolanaClusters**(`solanaRPCUrls?`, `chains?`): `string`[]

Defined in: utils/chainsUtils.ts:64

Resolves the Solana clusters an app can use.

## Parameters

### solanaRPCUrls?

`Partial`\<`Record`\<[`SolanaClusterMoniker`](/packages/orbit-solana/type-aliases/SolanaClusterMoniker.md), [`SolanaRpcUrl`](/packages/orbit-solana/type-aliases/SolanaRpcUrl.md)\>\>

Optional mapping of cluster monikers to RPC URLs. When provided, only these clusters are allowed.

### chains?

`ChainIdentifierArray`

Optional chain identifiers (e.g. `'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1'`, `'solana:devnet'`,
`'solana:mainnet-beta'`); when provided, only clusters present in this list (and allowed by `solanaRPCUrls`) are
returned.

## Returns

`string`[]

Cluster monikers, e.g. `['mainnet', 'devnet']`. Defaults to every cluster with a default RPC URL.
