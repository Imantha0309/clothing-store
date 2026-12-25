#!/usr/bin/env sh
set -eu

PORT="${PORT:-8080}"

php artisan package:discover --ansi >/dev/null 2>&1 || true
php artisan config:cache --ansi || true
php artisan route:cache --ansi || true
php artisan view:cache --ansi || true

# Run migrations only when explicitly enabled.
if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
  php artisan migrate --force --ansi
fi

exec php artisan serve --host=0.0.0.0 --port="${PORT}"