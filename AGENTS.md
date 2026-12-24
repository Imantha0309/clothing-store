# AGENTS.md

## Project
Luxury clothing store, golden desert theme ("Catseren"), monorepo.

- `backend/` — Laravel 13 (PHP 8.3+) API, MongoDB via `mongodb/laravel-mongodb`, Sanctum, Pest.
- `frontend/` — React 19 + TypeScript + Vite, Tailwind, TanStack Query, React Router, React Three Fiber, GSAP, Vitest, Playwright.
- `docs/` — read the relevant file before working: `ARCHITECTURE.md`, `DESIGN.md`, `ENGINEERING.md`, `ASSETS.md` (and `foundation.md` for setup).

## Layout rules
- Keep backend code in `backend/` and frontend code in `frontend/` (do not rename).
- API routes are versioned under `/api/v1/*`.
- Frontend dev server proxies `/api` to `http://localhost:8000`.
- Frontend device assets live in `frontend/public/media/` (e.g. `hero-woman-01.avif`).

## How to work
1. Read the related docs and existing code first.
2. Give a short plan with the files you will change. Wait for approval on large changes.
3. Build in small steps, with tests.
4. Run tests, lint and type check. Report the real output, including failures.
5. Check current package versions and official docs before installing. Do not invent APIs.

## Hard rules
- Prices are integers in minor units (centavos). The server calculates every total.
- Stock changes are atomic. An order can never push stock below 0.
- Validate every request with a FormRequest. Never pass raw request input into a query (NoSQL injection).
- Controllers stay thin; business logic lives in `app/Services`.
- Never store card data. Verify payment webhooks by signature, and make them idempotent.
- Secrets only in `.env`. Never read, print or commit them.
- Ask before deleting data, dropping collections, adding a paid service or deploying.
- Never skip, delete or weaken a test to make it pass.
- Every animation respects `prefers-reduced-motion` and has a static fallback.

## Design rules
- Use only colors and fonts from `docs/DESIGN.md` (obsidian, dune, gold, deep-gold, ivory, ember; Cormorant Garamond / Manrope).
- Never use gold (`#D9B45B`) for text on ivory (`#F6EFE2`); use deep-gold for text on light backgrounds. Gold is fine on obsidian.
- Gold is an accent: use sparingly.
- 4px spacing scale.
- Mobile first (360px). WCAG 2.2 AA: 4.5:1 text contrast, visible focus, labels, pause control for moving content.
- No 3D or sand animation until phase 3; no animation on product or checkout pages.

## Backend
- Copy `backend/.env.example` to `backend/.env` and set `DB_URI` / `DB_DATABASE`.
- Default local DB is MongoDB. A Docker Compose file is provided for a single-node replica set (`docker compose up -d`).
- Sessions/cache/queue are file/sync by default (no SQLite dependency).
- Health check: `GET /api/v1/health` (pings MongoDB).

Common commands (from `backend/`):
- `php artisan serve`
- `php artisan test`
- `php artisan migrate`
- `php artisan products:seed`
- `vendor/bin/pint --test`
- `vendor/bin/phpstan analyse --memory-limit=512M`

## Frontend
Common commands (from `frontend/`):
- `npm install`
- `npm run dev`
- `npm run lint`
- `npm run test`
- `npm run build`
- `npm run test:e2e`

## Conventions
- Keep changes small and consistent with existing structure.
- Do not commit secrets (`backend/.env` is ignored).
- Prefer updating docs when setup/commands change.
- Branch per feature, small commits (`feat:`, `fix:`, `test:`).
- Definition of done: works, tested, lint and types clean, errors/empty/loading states handled, keyboard usable.
