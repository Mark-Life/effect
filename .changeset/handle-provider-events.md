---
"effect": patch
---

Require an event handler when placing a shared-state owner that declares events. Reject these owners in `Component.withProviders`, where there is no handler.
