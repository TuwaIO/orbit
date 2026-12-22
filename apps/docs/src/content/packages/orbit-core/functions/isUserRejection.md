# isUserRejection()

> **isUserRejection**(`error`): `boolean`

Defined in: [utils/isUserRejection.ts:109](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/isUserRejection.ts#L109)

Determines whether an error represents an explicit user rejection or cancellation in a wallet prompt.

Walks nested `cause`, normalized `TuwaErrorState.raw`, and RPC `error` wrappers up to a bounded depth
with a cycle guard so circular error graphs never loop infinitely. Covers EIP-1193 (`4001`),
WalletConnect v2 (`5000` / `"Request was rejected"`), Ledger (`27013` / `0x6985`), Safe, Solana Wallet
Standard (`"Approval Denied"`), `UserRejectedRequestError`, `ACTION_REJECTED`, and common wallet phrasing.

Nodes, bundlers and sequencers reject transactions too. Words that do not name the user ("Transaction was rejected",
"Request was rejected", "Approval Denied") count only as the whole message, and not when a part of the error carries
a JSON-RPC server code (-32768 to -32000): such an answer has a reason the user should see.

## Parameters

### error

`unknown`

Any thrown error, provider object, or normalized `TuwaErrorState`.

## Returns

`boolean`

`true` if the error indicates that the user declined or cancelled the wallet request.
