# `useBatch`

`useBatch` divides an array into consecutive chunks, using a default batch
size of 50. It reuses each previous batch array when all of that batch's items
are unchanged by reference, which can help memoized batch renderers avoid
unnecessary updates.

The hook recalculates when the input array or batch size changes. It does not
make list rendering faster in every case; see [Large Lists](../concepts/large-lists.md)
for context on when batching may help.

Source: [`hooks/useBatch.js`](../../hooks/useBatch.js).
