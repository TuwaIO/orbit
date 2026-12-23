# SolanaRpcUrl

> **SolanaRpcUrl** = `string` \| readonly `string`[]

Defined in: [types.ts:20](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-solana/src/types.ts#L20)

The RPC URL of a cluster, or several, the preferred one first: a read goes to the next when one fails or does not answer
in 10 seconds.
