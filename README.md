# Growth Tour

Aplikasi gratis yang menemani orang tua mengajar dan mengasuh anak dari lahir sampai 6 tahun: aktivitas harian, resep MPASI, dan panduan perawatan sesuai usia.

Status: kerangka awal. Fitur aplikasi belum dibuat.

## Teknologi

- Laravel 12 dan MySQL
- PWA; versi Android menyusul
- Data anak disimpan di ponsel orang tua, tanpa login

## Menjalankan di komputer

Perlu PHP 8.2 ke atas, Composer, dan MySQL.

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

## Deploy ke Hostinger

Pertama kali: clone repo ke folder situs, salin `.env.example` menjadi `.env`, isi `APP_URL` dan database, lalu atur `APP_ENV=production` dan `APP_DEBUG=false`.

Setelah itu cukup:

```bash
git pull && bash deploy.sh
```

Hasil build tampilan (`public/build`) ikut disimpan di repo, jadi server tidak perlu Node.js.
