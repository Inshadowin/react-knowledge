# Rendering and Remounting

Rendering updates a component's output; remounting discards its previous
instance and initializes it again. Distinguish the two when state appears to
reset or an input loses its value.

An element can remount when it is added, its key changes, its position in the
tree changes, or its type changes. Keep component types stable and use keys
that represent item identity. When a reset is intentional, a deliberate key
change can express that intent.

Rendering can also follow local state, changed context, changed props, or a
parent render. Memoization may skip some renders when props are stable, but it
does not prevent updates from a component's own state or consumed context.

See the detailed examples in the
[rendering resource](../resources/rendering.md).
