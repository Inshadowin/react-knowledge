# Memoization

`React.memo`, `useMemo`, and `useCallback` can help avoid work when values
remain stable. They are most useful when a component is expensive to render
and its props can remain referentially stable.

New arrays, objects, and functions created during rendering are different
references on each render, so they can defeat shallow prop comparisons.
Memoize only where it helps, and keep component behavior correct without
assuming that memoization prevents state or context updates.

For examples involving stable defaults and memoized components, see the
[memoization resource](../resources/memoization.md).
