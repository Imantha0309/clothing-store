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
   php artisan serve
   ```

3. Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

Frontend: http://localhost:5173  
Backend: http://localhost:8000

### Health check
- `GET /api/v1/health` pings MongoDB and returns JSON status.
- The frontend home page fetches and displays this health status.

### Notes
- Default backend drivers are MongoDB-friendly for this foundation: session=`file`, cache=`file`, queue=`sync`.
- No SQLite dependency remains in the default configuration.
- CI runs Pint, Larastan, Pest, and frontend lint/test/build.
