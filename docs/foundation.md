# Docs

## Foundation (Phase 0)

### Stack

- Backend: Laravel 13 (`backend/`), PHP 8.3+, MongoDB (`mongodb/laravel-mongodb`)
- Frontend: React 19 + TypeScript + Vite + Tailwind (`frontend/`)

### Local development

1. Start MongoDB (single-node replica set):

   ```bash
   docker compose up -d
   ```

   If Docker is not available, use a local MongoDB instance or MongoDB Atlas and set `DB_URI` in `backend/.env`.

2. Backend:

   ```bash
   cd backend
   cp .env.example .env
   composer install
   php artisan key:generate
   php artisan migrate
   php artisan products:seed
   php artisan serve
   ```

3. Frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

Frontend: http://localhost:5173  |  Backend: http://localhost:8000  |  Styleguide: http://localhost:5173/styleguide

### Health check

- API: `GET /api/v1/health` pings MongoDB and returns JSON status.
- The frontend home page no longer shows the health box (the endpoint remains available).

### Catalog (p1-catalog)

- `GET /api/v1/products` — list published products with optional filters:
  - `gender` (`women|men`), `category` (`tops|bottoms|dresses|outerwear|accessories`), `drop` (string)
  - `size` (`XS|S|M|L|XL|ONE`), `color` (string) — match variants on the product
  - `min_price`, `max_price` (centavos) — match variants on the product
  - `sort` (`name`, `price`, `created_at`, with `-` prefix for descending)
  - `page`, `limit` (default 15, max 100)
- `GET /api/v1/products/{slug}` — product with its variants (404 if draft or not found)
- Only `status = 'published'` products are visible.
- Seed: `php artisan products:seed` (24 published products, all `drop="001-first-light"`, 2–4 variants each, plus 2 draft products hidden from listings)
- `min_price_minor` on `Product` is currently only set by the seeder; phase 6 must update it whenever variants change.

### Tests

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

### Notes

- Default drivers are MongoDB-friendly for this foundation: `SESSION_DRIVER=file`, `CACHE_STORE=file`, `QUEUE_CONNECTION=sync`.
- No SQLite dependency remains in the default configuration.
- CI runs Pint, Larastan, Pest, and frontend lint/test/build, starting its own MongoDB replica set (not Atlas).
- Do not commit `backend/.env`.
- See `AGENTS.md` for project notes.
