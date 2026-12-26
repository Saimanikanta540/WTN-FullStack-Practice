# UserService

Planned for Phase 2. Own `estate_user_db.user_profiles`. Provide the signed-in customer's or agent's profile by JWT subject. A first PUT creates it without a cross-schema join.

**First verification** — Repeat the same profile save and verify a single row. Check another account cannot read or replace it.

[Service map](../../README.md) · [Architecture](../../docs/ARCHITECTURE.md) · [Test plan](../../docs/TESTING_STRATEGY.md)
