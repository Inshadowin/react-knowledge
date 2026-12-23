# Large Lists

Large lists need more than fewer DOM nodes: rendering and updating each item
can also become expensive. Consider virtualization, stable item identifiers,
memoized item wrappers, and batching where the workload benefits from it.

Keep item APIs stable and avoid using array positions as identity when items
can be inserted, removed, or reordered. Batching is not automatically faster;
measure it against the cost of rendering the actual items.

The repository's batching hook is documented in
[`useBatch`](../components/use-batch.md), with its implementation at
[`hooks/useBatch.js`](../../hooks/useBatch.js). The original discussion of
virtualization, wrappers, IDs, and batching is in the
[large-lists resource](../resources/large-lists.md).
