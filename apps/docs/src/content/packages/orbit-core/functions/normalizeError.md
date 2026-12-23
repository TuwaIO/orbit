# normalizeError()

> **normalizeError**(`error`): [`TuwaErrorState`](/packages/orbit-core/interfaces/TuwaErrorState.md)

Defined in: [utils/normalizeError.ts:182](https://github.com/TuwaIO/orbit/blob/main/packages/orbit-core/src/utils/normalizeError.ts#L182)

Normalizes any error into a persistence-safe TuwaErrorState.

In the raw details an object that holds itself ends in `[Circular]`, and a large one met again is `[Repeated]`.

## Parameters

### error

`unknown`

Any error value (Error, string, object, etc.)

## Returns

[`TuwaErrorState`](/packages/orbit-core/interfaces/TuwaErrorState.md)

TuwaErrorState with user-friendly message and full raw details

## Example

```typescript
try {
  await sendTransaction();
} catch (e) {
  const normalized = normalizeError(e);
  set({ error: normalized });
}
```
