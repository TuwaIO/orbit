# IMPERSONATED\_SOLANA\_ADDRESS\_STORAGE\_KEY

> `const` **IMPERSONATED\_SOLANA\_ADDRESS\_STORAGE\_KEY**: `"satellite-connect:impersonatedSolanaAddress"` = `'satellite-connect:impersonatedSolanaAddress'`

Defined in: [utils/impersonatedHelpers.ts:14](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/impersonatedHelpers.ts#L14)

Dedicated local storage key for the Solana view-only impersonated address.
Kept separate from [IMPERSONATED\_ADDRESS\_STORAGE\_KEY](/packages/orbit-core/variables/IMPERSONATED_ADDRESS_STORAGE_KEY.md) so EVM and Solana impersonated
addresses never collide.
