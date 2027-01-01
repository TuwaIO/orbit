# TuwaErrorState

Defined in: [utils/normalizeError.ts:13](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/normalizeError.ts#L13)

Normalized error state that is safe for Zustand persistence.
- `message`: User-friendly error message for display
- `raw`: Error details as JSON-serializable object for debugging/copying

A URL in either is cut to its host (see `normalizeError`).

## Properties

### message

> **message**: `string`

Defined in: [utils/normalizeError.ts:14](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/normalizeError.ts#L14)

***

### raw

> **raw**: `Record`\<`string`, `unknown`\>

Defined in: [utils/normalizeError.ts:15](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/normalizeError.ts#L15)
