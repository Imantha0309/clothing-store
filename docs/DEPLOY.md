# Deployment (Free Demo)

Target (free demo):
- **Frontend:** Cloudflare Pages (`frontend/`)
- **Backend:** Render Docker Web Service (`backend/`, Docker)
- **Database:** MongoDB Atlas

Do **not** commit secrets. Set secrets only in Render/Cloudflare/Atlas dashboards.

## 1) MongoDB Atlas
1. Create a free Atlas cluster and database user.
2. Allow Render egress IPs / required network access (for demo, follow Atlas network access settings you choose).
3. Create a database (e.g. `clothing_store`).
4. Copy the connection string for `DB_URI` (keep it secret).

## 2) Backend (Render Docker Web Service)
- Service type: **Web Service** (Docker)
- Root directory: `backend`
- Dockerfile: `backend/Dockerfile`
- Health check path: `/api/v1/health`
- Demo queue mode: `QUEUE_CONNECTION=sync` (no separate worker)

### Backend environment variables (names only / examples where safe)
| Name | Required | Notes |
|---|---|---|
| `APP_NAME` | yes | e.g. `Clothing Store` |
| `APP_ENV` | yes | `staging` |
| `APP_KEY` | yes | generate with `php artisan key:generate --show` (secret) |
| `APP_DEBUG` | yes | `false` |
| `APP_URL` | yes | Render backend URL (https://...) |
| `FRONTEND_URL` | yes | Cloudflare Pages URL (https://...), used for CORS allowlist |
| `LOG_CHANNEL` | yes | `stack` |
| `LOG_LEVEL` | yes | `info` (or `warning`) |
| `DB_CONNECTION` | yes | `mongodb` |
| `DB_URI` | yes | MongoDB Atlas URI (secret) |
| `DB_DATABASE` | yes | Atlas database name |
| `SESSION_DRIVER` | yes | `file` (demo) |
| `SESSION_LIFETIME` | no | `120` |
| `CACHE_STORE` | yes | `file` (demo) |
| `QUEUE_CONNECTION` | yes | `sync` (demo) |
| `FILESYSTEM_DISK` | yes | `local` (demo) |
| `MAIL_MAILER` | yes | `log` (demo) |
| `MAIL_FROM_ADDRESS` | no | demo sender |
| `MAIL_FROM_NAME` | no | app name |
| `SIMULATED_PAYMENTS_ENABLED` | yes | `true` (demo only) |
| `SIMULATED_PAYMENTS_SECRET` | yes | secret; demo simulated payments only |
| `SIMULATED_WEBHOOK_SECRET` | yes | secret; demo simulated payments only |
| `RUN_MIGRATIONS` | no | `true` to run migrations on container start (use carefully) |
| `CLOUDINARY_URL` | no | Cloudinary URL (secret). When set, admin product image uploads use signed Cloudinary upload; when unset, local storage is used |

### Render notes
- Render sets `PORT`; the container entrypoint uses it.
- The Docker image includes the **mongodb PHP extension**.
- Do not enable debug in staging/demo.
- Simulated payments are **demo-only** and must be clearly labelled in UI/docs.

## 3) Frontend (Cloudflare Pages)
- Project root: `frontend`
- Build command: `npm run build`
- Build output directory: `dist`
- SPA routing: `frontend/public/_redirects` includes `/* /index.html 200`

### Frontend environment variables (names only)
| Name | Required | Notes |
|---|---|---|
| `VITE_API_URL` | yes | Backend base URL (e.g. `https://your-backend.onrender.com`) |

## 4) CORS / API config
- Frontend reads `VITE_API_URL` for API calls.
- Backend CORS allows only `FRONTEND_URL` (set to the Cloudflare Pages domain).
- Do not use wildcard CORS in staging/demo.

## 5) Staging safety checklist
- `APP_ENV=staging`
- `APP_DEBUG=false`
- `QUEUE_CONNECTION=sync` (demo)
- Simulated payments only; labels visible
- No real card data stored
- Secrets only in platform env vars / `.env` (never committed)
- Run: `php artisan config:cache` (entrypoint does this), migrations only when intended

## 6) Local Docker (optional smoke test)
From `backend/`:
```bash
docker build -t clothing-store-backend .
docker run --rm -p 8080:8080 --env-file .env clothing-store-backend
```
(Use local `.env`; do not commit it.)