# PimlicoUrlConfig

Defined in: packages/orbit-evm/src/utils/bundlerUtils.ts:38

Configuration options for generating Pimlico Bundler RPC URLs.

## Properties

### apiKey?

> `optional` **apiKey?**: `string`

Defined in: packages/orbit-evm/src/utils/bundlerUtils.ts:42

Optional Pimlico API key. If omitted, falls back to public RPC or bundlerUrl.

***

### bundlerUrl?

> `optional` **bundlerUrl?**: `string`

Defined in: packages/orbit-evm/src/utils/bundlerUtils.ts:44

Optional explicit custom bundler RPC URL that takes precedence.

***

### chainId

> **chainId**: `number`

Defined in: packages/orbit-evm/src/utils/bundlerUtils.ts:40

Target EVM chain ID (e.g. 1 for Ethereum Mainnet, 11155111 for Sepolia).
