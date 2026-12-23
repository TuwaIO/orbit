# normalizeError()

> **normalizeError**(`error`): [`TuwaErrorState`](/packages/orbit-core/interfaces/TuwaErrorState.md)

Defined in: [utils/normalizeError.ts:220](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/normalizeError.ts#L220)

Normalizes any error into a persistence-safe TuwaErrorState.

The URLs in the message and in the raw details are cut to their host (`https://rpc.example/***`): viem quotes the
endpoint of a failed request in its message, its stack and its cause. The address of a script in a stack trace and a
link to a page under `/docs/` stay whole.

There an object that holds itself ends in `[Circular]`, and a large one met again is `[Repeated]`.

## Parameters

### error

`unknown`

Any error value (Error, string, object, etc.)

## Returns

[`TuwaErrorState`](/packages/orbit-core/interfaces/TuwaErrorState.md)

TuwaErrorState with user-friendly message and raw details

## Example

```typescript
try {
  await sendTransaction();
} catch (e) {
  const normalized = normalizeError(e);
  set({ error: normalized });
}
```
