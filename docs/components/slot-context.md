# Slot Context

`createSlotContext(name)` creates a small context-based slot system. A
descendant can register content with the returned `Portal`; a consumer renders
registered content with `useSlots`. `withSlotContext` wraps a component in the
provider.

This is an example of scoped content registration, not a general replacement
for React portals. The registered content is rendered where `useSlots` is
used in the provider's subtree.

Source: [`context/slots.tsx`](../../context/slots.tsx).
