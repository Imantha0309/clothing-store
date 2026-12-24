---
description: Phase 5 - accounts, orders, payment
---
Read docs/ARCHITECTURE.md and docs/ENGINEERING.md.
Ask me which payment provider and currency before planning.

Task:
- Register, login, password reset, addresses, order history
- Checkout: server totals, atomic stock reservation, idempotency key
- Hosted or tokenized payment in test mode, signed idempotent webhooks
- Release stock on failure or timeout; confirmation email through a queue

Done when the tests listed in ENGINEERING.md pass. Use test keys only.
$ARGUMENTS
