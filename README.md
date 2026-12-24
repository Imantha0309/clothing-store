# clothing-store

Clothing store web application (Laravel + React).

## Overview

Monorepo layout:

- `backend/`: Laravel 13 API (PHP 8.3+), MongoDB via `mongodb/laravel-mongodb`.
- `frontend/`: React 19 + TypeScript + Vite + Tailwind.

The Vite dev server proxies `/api` requests to `http://localhost:8000`.

## Prerequisites

- PHP 8.3+ with extensions: `mongodb`, `openssl`, `curl`, `mbstring`, `fileinfo`, `zip`.
- Composer.
- Node.js `^20.19.0 || >=22.12.0` and npm.
- MongoDB (local single-node replica set via Docker Compose, or MongoDB Atlas).

## Setup

### 1. MongoDB

Start the included single-node replica set:

```bash
docker compose up -d
```

If you do not use Docker, set `DB_URI` in `backend/.env` to your MongoDB connection string (including Atlas).

### 2. Backend

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan products:seed
php artisan serve
```

Backend runs on http://localhost:8000.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173.

## Health check

- API: `GET /api/v1/health` (pings MongoDB)
- The frontend home page no longer shows the health box (the endpoint remains available).

## Catalog (p1-catalog)

- `GET /api/v1/products` — list published products with optional filters:
  - `gender` (`women|men`), `category` (`tops|bottoms|dresses|outerwear|accessories`), `drop` (string)
  - `size` (`XS|S|M|L|XL|ONE`), `color` (string) — match variants on the product
  - `min_price`, `max_price` (centavos) — match variants on the product
  - `sort` (`name`, `price`, `created_at`, with `-` prefix for descending)
  - `page`, `limit` (default 15, max 100)
- `GET /api/v1/products/{slug}` — product with its variants (404 if draft or not found)
- Only `status = 'published'` products are visible.
- Seed: `php artisan products:seed` (24 published products, all `drop="001-first-light"`, 2–4 variants each, plus 2 draft products hidden from listings)
- `min_price_minor` is currently only set by the seeder; phase 6 must update it whenever variants change.

## Checks

Backend (from `backend/`):

```bash
php artisan test
vendor/bin/pint --test
vendor/bin/phpstan analyse --memory-limit=512M
```

Frontend (from `frontend/`):

```bash
npm run lint
npm run test
npm run build
npm run test:e2e
```

## Notes

- Default drivers are MongoDB-friendly for this foundation: `SESSION_DRIVER=file`, `CACHE_STORE=file`, `QUEUE_CONNECTION=sync`.
- Do not commit `backend/.env`.
- See `AGENTS.md` and `docs/foundation.md` for project notes.
