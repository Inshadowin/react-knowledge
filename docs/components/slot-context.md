# Slot Context

`createSlotContext(name)` creates a small context-based slot system. A
descendant can register content with the returned `Portal`; a consumer renders
registered content with `useSlots`. `withSlotContext` wraps a component in the
provider.

This is an example of scoped content registration, not a general replacement
for React portals. The registered content is rendered where `useSlots` is
used in the provider's subtree.

## Limitations

Using `children` prop means "fresh" JSX might re-trigger registration event as it's a new object.
Memoize child components, so they don't render when they don't change and trigger feedback loop

Source: [`context/slots.tsx`](../../context/slots.tsx).

Package Example: [`react-slots`](https://github.com/Inshadowin/react-slots/tree/main)
