---
description: Phase 0 - repo, Docker, CI
---
Read docs/ARCHITECTURE.md and docs/ENGINEERING.md.

Task: set up the foundation.
- `api/`: latest stable Laravel supported by mongodb/laravel-mongodb, Sanctum, Pest, Pint, Larastan
- `web/`: Vite React TypeScript, Tailwind, ESLint, Vitest, Playwright
- docker-compose with MongoDB as a single-node replica set
- `.env.example`, `.gitignore`, README with run steps, GitHub Actions CI
- GET /api/v1/health that pings MongoDB, and a web page that shows the result

Done when: a fresh clone runs by following the README, and tests pass.
Start with a short plan. $ARGUMENTS
