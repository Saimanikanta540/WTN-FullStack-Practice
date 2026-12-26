# AuthService

[Phase 2 implementation](../../docs/PHASE_2.md). Own accounts and BCrypt hashes in `estate_auth_db`. Expose registration, login and ADMIN account controls. Issue short-lived signed JWTs. Keep profile edits in UserService.

**First verification** — Reject public ADMIN registration and duplicate email. Verify disabled login and a valid token through the Gateway.

[Service map](../../README.md) · [Architecture](../../docs/ARCHITECTURE.md) · [Test plan](../../docs/TESTING_STRATEGY.md)
