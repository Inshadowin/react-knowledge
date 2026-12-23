# Popup

`Popup` displays content relative to a trigger. It supports controlled or
internal open state, configurable alignment and flipping, width constraints,
and a render-prop trigger that receives its ref, click handler, and open state.

The implementation uses `usePopupPosition` to measure and position the popup,
renders it through a portal, and registers open popups in a context stack so
nested popups can handle outside clicks without closing their parents
incorrectly.

Source:

- [`components/popups/Popup.tsx`](../../components/popups/Popup.tsx)
- [`components/popups/PopupContext.tsx`](../../components/popups/PopupContext.tsx)
- [`components/popups/usePopupPosition.ts`](../../components/popups/usePopupPosition.ts)
- [`components/popups/Portal.tsx`](../../components/popups/Portal.tsx)

See also the [portals and overlays pattern](../patterns/portals-and-overlays.md).
