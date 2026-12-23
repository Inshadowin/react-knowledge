# Context as an Application Tool

React context can be a lightweight way to provide scoped state and behavior
without introducing a separate state manager. Organize providers around the
responsibilities and dependencies of the application; split contexts when
consumers need different parts of the state or API.

Useful patterns covered in the reference:

- Defaults and optional providers for reusable hooks.
- Layering or expanding values in nested providers.
- Separate state and API contexts to limit unrelated re-renders.
- Using different providers to configure read-only and editable behavior.
- Keeping context values focused to avoid notifying unrelated consumers.

These are design options, not rules to apply everywhere. Choose the simplest
source of state that fits the application.

For the full examples and further discussion, see
[Context resource](../resources/context.md).
