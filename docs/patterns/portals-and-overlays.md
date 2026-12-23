# Portals and Overlays

Portals render UI outside its usual DOM parent. They are useful for overlays
that need to escape clipping or stacking contexts, such as popups and drawers.
They do not by themselves solve positioning, focus management, or accessibility;
those concerns still need to be handled by the overlay.

Examples in this repository:

- [`components/Portal.js`](../../components/Portal.js) is a minimal portal
  example.
- [`components/popups/Portal.tsx`](../../components/popups/Portal.tsx) is the
  typed portal used by the popup components.
- [Popup](../components/popup.md) combines a portal with positioning and
  outside-click handling.
- [Drawer](../components/drawer.md) uses a portal for a side panel.

The full discussion and demo are in the
[portals and overlays resource](../resources/portals-and-overlays.md).
