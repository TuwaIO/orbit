# Changelog

## [1.0.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.8.0...orbit-solana-v1.0.0) (2027-01-01)


### Features

* **orbit-core:** add isUserRejection, isEvmAddress and isSolanaAddress ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-core:** keep a view-only Solana address apart from the EVM one ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-evm:** look up the ENS avatar only with the ensAvatar option ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-solana:** draw the avatar of an address locally, look up SNS names and pictures only with an option ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))


### Bug Fixes

* **orbit-core:** accept only Solana addresses that decode to 32 bytes ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-core:** do not fail when browser storage is full or blocked ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-core:** isSafeApp and the properties with saved values are gone, their methods stay ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-core:** return undefined when no adapter has the key ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-core:** shorten URLs to their host in normalized errors and keep nested causes ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-core:** the link to the wallet guide of a network is chooseWallet ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-evm:** recognize a refused network switch in more wallets ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-solana:** cache clients by their final RPC URLs ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-solana:** move to the next RPC endpoint when one does not answer in 10 seconds ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-solana:** refuse localnet without a URL of its own ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))
* **orbit-solana:** set an upper bound for the @solana/kit peer ([189acaf](https://github.com/TuwaIO/orbit/commit/189acaf259d1433781ac48b28666e61ed157450b))

## [0.8.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.7.4...orbit-solana-v0.8.0) (2026-11-26)


### Features

* several RPC URLs of a chain, the next one when one does not answer ([#66](https://github.com/TuwaIO/orbit/issues/66)) ([5a98f95](https://github.com/TuwaIO/orbit/commit/5a98f952ff8428dcb68b1db19a0f8b340128704d))

## [0.7.4](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.7.3...orbit-solana-v0.7.4) (2026-11-07)


### Bug Fixes

* **orbit-solana:** the connected Solana wallet is found by its exact address ([#57](https://github.com/TuwaIO/orbit/issues/57)) ([47bf1e8](https://github.com/TuwaIO/orbit/commit/47bf1e84932c7659fe4a23f4c2330261efb100cf))

## [0.7.3](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.7.2...orbit-solana-v0.7.3) (2026-11-07)


### Bug Fixes

* **orbit-core:** importing no longer fails with blocked storage, one connector type per wallet, and the base helpers ([#55](https://github.com/TuwaIO/orbit/issues/55)) ([50dfabc](https://github.com/TuwaIO/orbit/commit/50dfabcf095b8b118b29122eb4b7ca11991fecdc))

## [0.7.2](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.7.1...orbit-solana-v0.7.2) (2026-10-28)


### Bug Fixes

* **orbit-solana:** watchAvailableSolanaConnectors calls back when a Wallet Standard wallet registers or unregisters ([1c8cdbd](https://github.com/TuwaIO/orbit/commit/1c8cdbd24e631a43a69cd67799b2af2bd0ad9827))

## [0.7.1](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.7.0...orbit-solana-v0.7.1) (2026-10-20)


### Bug Fixes

* orbit solana solana/kit deps version ([64b52ca](https://github.com/TuwaIO/orbit/commit/64b52ca7f118deaba4c2b15086b80c90413d2552))

## [0.7.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.6.0...orbit-solana-v0.7.0) (2026-10-20)


### Features

* shared Solana message signer with a /signer entry that loads only @solana/kit ([84b45fb](https://github.com/TuwaIO/orbit/commit/84b45fbd190308da71571fa1a316bdc0b742e46c))

## [0.6.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.5.0...orbit-solana-v0.6.0) (2026-10-15)


### Features

* updated packages and recent connectors utils ([3ffd01d](https://github.com/TuwaIO/orbit/commit/3ffd01d7234f1a4b4aeab95067767c93ea8478b4))

## [0.5.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.4.1...orbit-solana-v0.5.0) (2026-10-09)


### Features

* add createSolanaTransactionSendingSigner, a Kit sending signer for Wallet Standard accounts without React ([50f8c46](https://github.com/TuwaIO/orbit/commit/50f8c46c01e3a78e3dcec7ba51dc3e3b82f6717e))

## [0.4.1](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.4.0...orbit-solana-v0.4.1) (2026-10-08)


### Bug Fixes

* packages description ([f6b8dee](https://github.com/TuwaIO/orbit/commit/f6b8dee1ca37f5e407d0c00d45ceac1135d3cacd))

## [0.4.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.3.3...orbit-solana-v0.4.0) (2026-10-03)


### Features

* updated solana chain id logic ([f1d9843](https://github.com/TuwaIO/orbit/commit/f1d98439e41ccaf2a6bb2af60125f5a1706ef41e))

## [0.3.3](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.3.2...orbit-solana-v0.3.3) (2026-09-30)


### Bug Fixes

* updated docs links and packages ([7ee5182](https://github.com/TuwaIO/orbit/commit/7ee51828ae8a67575b4a1ee293de5afa28214f88))

## [0.3.2](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.3.1...orbit-solana-v0.3.2) (2026-09-27)


### Bug Fixes

* updated default claster for solana ([b523968](https://github.com/TuwaIO/orbit/commit/b523968e9c1c9ace9bbb771c4ca1744327662971))

## [0.3.1](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.3.0...orbit-solana-v0.3.1) (2026-09-26)


### Bug Fixes

* updated docs and minor code fixes ([1cbb8a6](https://github.com/TuwaIO/orbit/commit/1cbb8a63458d045e1d026017fc27d1e82cbbc50b))

## [0.3.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.13...orbit-solana-v0.3.0) (2026-09-08)


### Features

* update ([#39](https://github.com/TuwaIO/orbit/issues/39)) ([8a58cff](https://github.com/TuwaIO/orbit/commit/8a58cfffb191d72d9775a922e26c68d1775a7460))

## [0.2.13](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.12...orbit-solana-v0.2.13) (2026-07-24)

### Bug Fixes

- socket.io ([6ac685b](https://github.com/TuwaIO/orbit/commit/6ac685bae731e6d40fc4cf3ed6b951a57ad228f7))

## [0.2.12](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.11...orbit-solana-v0.2.12) (2026-07-24)

### Bug Fixes

- updated packages and rules for socket.io ([8ec2331](https://github.com/TuwaIO/orbit/commit/8ec233146b62789dea4760ee3a5c2fa417c0e9cc))

## [0.2.11](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.10...orbit-solana-v0.2.11) (2026-07-19)

### Bug Fixes

- docs meta ([12a30fd](https://github.com/TuwaIO/orbit/commit/12a30fdc504e493db19e2812b9ac63871ff38607))
- updated packages ([0121a86](https://github.com/TuwaIO/orbit/commit/0121a86e7e652134f2cc78c50d53c59b4aeee9ca))

## [0.2.10](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.9...orbit-solana-v0.2.10) (2026-06-21)

### Bug Fixes

- updated docs ([221b296](https://github.com/TuwaIO/orbit/commit/221b2966e8edacd5f0587cf1c2f7eb9eae0914fe))

## [0.2.9](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.8...orbit-solana-v0.2.9) (2026-06-20)

### Bug Fixes

- build ([db1d00f](https://github.com/TuwaIO/orbit/commit/db1d00f79859dd4af165cfca1132c0fe4c5a21dd))

## [0.2.8](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.7...orbit-solana-v0.2.8) (2026-06-20)

### Bug Fixes

- build ([491087d](https://github.com/TuwaIO/orbit/commit/491087d189c80450531934d387d2561f19f84165))

## [0.2.7](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.6...orbit-solana-v0.2.7) (2026-06-18)

### Bug Fixes

- updated packages ([5fe5732](https://github.com/TuwaIO/orbit/commit/5fe5732ca1d7cea2e05cb35be17cf6c43483bbc2))

## [0.2.6](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.5...orbit-solana-v0.2.6) (2026-05-09)

### Bug Fixes

- orbit solana ([92c2f6b](https://github.com/TuwaIO/orbit/commit/92c2f6b32090371b591e0de9b494650ef3c0d04f))

## [0.2.5](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.4...orbit-solana-v0.2.5) (2026-05-09)

### Bug Fixes

- updated packages ([4fa48cd](https://github.com/TuwaIO/orbit/commit/4fa48cdb5cfb490f91f03622a5064786dcd97c52))

## [0.2.4](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.3...orbit-solana-v0.2.4) (2026-04-27)

### Bug Fixes

- evm ENS work (added chain customization); updated: packages ([#25](https://github.com/TuwaIO/orbit/issues/25)) ([782a2ad](https://github.com/TuwaIO/orbit/commit/782a2ad44ed32181aaef9c17d68f68726e6d4f13))

## [0.2.3](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.2...orbit-solana-v0.2.3) (2026-01-26)

### Bug Fixes

- small docs update ([4ac91cf](https://github.com/TuwaIO/orbit/commit/4ac91cf8527138d6c325338224fa71155df52914))

## [0.2.2](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.1...orbit-solana-v0.2.2) (2026-01-07)

### Bug Fixes

- optimization ([ba33c22](https://github.com/TuwaIO/orbit/commit/ba33c220ac7b8fc799693836d95246dc53ed5cc6))

## [0.2.1](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.2.0...orbit-solana-v0.2.1) (2025-12-28)

### Bug Fixes

- added chains utils and update deps ([#12](https://github.com/TuwaIO/orbit/issues/12)) ([4c97799](https://github.com/TuwaIO/orbit/commit/4c97799ff82f433a987cfeb25e312d49e7f3c979))

## [0.2.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.1.1...orbit-solana-v0.2.0) (2025-12-01)

### Features

- update packages and logic ([#8](https://github.com/TuwaIO/orbit/issues/8)) ([babb6a7](https://github.com/TuwaIO/orbit/commit/babb6a7e1977f66a4e0a1eeb5ed61b66133db55e))

## [0.1.1](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.1.0...orbit-solana-v0.1.1) (2025-10-23)

### Bug Fixes

- update readme's ([5334553](https://github.com/TuwaIO/orbit/commit/5334553164f38f4faaad086bce1d80a6d1ae5add))

## [0.1.0](https://github.com/TuwaIO/orbit/compare/orbit-solana-v0.0.4...orbit-solana-v0.1.0) (2025-10-21)

### Features

- initialize ([4c98d18](https://github.com/TuwaIO/orbit/commit/4c98d18e74e3b6494c65a06d0224403600792e2b))

### Bug Fixes

- deploy ([0b53103](https://github.com/TuwaIO/orbit/commit/0b53103638e074f353d151f20c94c51d1dbc9b60))

## [0.0.4](https://github.com/TuwaIO/satellite-connect/compare/orbit-solana-v0.0.3...orbit-solana-v0.0.4) (2025-09-25)

### Bug Fixes

- readme's ([f798a7a](https://github.com/TuwaIO/satellite-connect/commit/f798a7a8b6779f0c912b215cee3e56c2f0f623d8))

## [0.0.3](https://github.com/TuwaIO/satellite-connect/compare/orbit-solana-v0.0.2...orbit-solana-v0.0.3) (2025-09-25)

### Bug Fixes

- initialize deploy to npm ([b71fe90](https://github.com/TuwaIO/satellite-connect/commit/b71fe901d1eadfc065689d6c1054535fdffc7308))

## [0.0.2](https://github.com/TuwaIO/satellite-connect/compare/orbit-solana-v0.0.1...orbit-solana-v0.0.2) (2025-09-25)

### Bug Fixes

- finished initial solana connection ([bbc901b](https://github.com/TuwaIO/satellite-connect/commit/bbc901b8bff3563e4096dc064e78e33cabbe6cb0))
- readmes ([8af5ba7](https://github.com/TuwaIO/satellite-connect/commit/8af5ba76f248b2d5386322999904d21ced4220f4))
