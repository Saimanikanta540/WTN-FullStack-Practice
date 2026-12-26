# NotificationService

Planned for Phase 4. Own `estate_notification_db`. Consume ESTATE events into the recipient's persistent inbox. Expose list and mark-read operations.

**First verification** — Replay an event and verify one row. Check recipient isolation, restart persistence and the dead-letter path.

[Service map](../../README.md) · [Architecture](../../docs/ARCHITECTURE.md) · [Test plan](../../docs/TESTING_STRATEGY.md)
