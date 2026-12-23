# createBundlerRpcClient()

> **createBundlerRpcClient**(`config`): `BundlerClient`\<`HttpTransport`\>

Defined in: [packages/orbit-evm/src/utils/bundlerUtils.ts:234](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-evm/src/utils/bundlerUtils.ts#L234)

Creates or retrieves a cached Viem Bundler Client configured for the resolved Pimlico endpoint.

User operations sent with it are priced at the `fast` gas price of `pimlico_getUserOperationGasPrice` (Pimlico
refuses operations priced below it); a bundler without that method gets the fees of the chain, estimated through
`config.client`. Pass `userOperation.estimateFeesPerGas` to price them yourself.

Side effects: caches the client in memory by its URL and by whether it has a paymaster and a client, unless `config`
has any other option (`account`, `paymasterContext`, `userOperation`, `pollingInterval`…): that makes a client of its
own on every call. Each user operation sent with a client requests the gas price from the bundler.

## Parameters

### config

[`BundlerRpcClientConfig`](/packages/orbit-evm/type-aliases/BundlerRpcClientConfig.md)

Bundler URL and optional client configuration parameters.

## Returns

`BundlerClient`\<`HttpTransport`\>

Cached or newly instantiated BundlerClient.
