#!/usr/bin/env bash
# Pakai di server: git pull && bash deploy.sh
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f .env ]; then
    echo "File .env belum ada. Salin dari .env.example, isi APP_URL dan database, lalu jalankan lagi." >&2
    exit 1
fi

composer install --no-dev --optimize-autoloader --no-interaction

if ! grep -q '^APP_KEY=base64:' .env; then
    php artisan key:generate --force
fi

php artisan migrate --force
php artisan optimize:clear
php artisan optimize

echo "Deploy selesai."
