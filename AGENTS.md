# AGENTS.md

## Project
Clothing store web application (monorepo).

- `backend/` ? Laravel 13 (PHP 8.3+) API, MongoDB via `mongodb/laravel-mongodb`.
- `frontend/` ? React + TypeScript + Vite + Tailwind.

## Layout rules
- Keep backend code in `backend/` and frontend code in `frontend/` (do not rename).
- API routes are versioned under `/api/v1/*`.
- Frontend dev server proxies `/api` to `http://localhost:8000`.

## Backend
- Copy `backend/.env.example` to `backend/.env` and set `DB_URI` / `DB_DATABASE`.
- Default local DB is MongoDB. A Docker Compose file is provided for a single-node replica set (`docker compose up -d`).
- Sessions/cache/queue are file/sync by default (no SQLite dependency).
- Health check: `GET /api/v1/health` (pings MongoDB).

Common commands (from `backend/`):
- `php artisan serve`
- `php artisan test`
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
