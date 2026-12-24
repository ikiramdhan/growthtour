# Growth Tour

Aplikasi gratis yang menemani orang tua mengajar dan mengasuh anak dari lahir sampai 6 tahun: aktivitas harian, resep MPASI, dan panduan perawatan sesuai usia.

Tampilan untuk orang tua ada di `/`, panel admin di `/kelola`.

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

Pertama kali di server, buat admin (kata sandi ditanyakan, tidak tampil di layar):

```bash
php artisan kelola:admin email@anda.id
```

## Materi

Resep Kemenkes yang sudah terbit ada di `database/materi`. Materi lain tidak disimpan di repo ini. Impor file JSON lewat `/kelola` atau `php artisan materi:impor file.json`. Semua masuk sebagai draf. Materi kesehatan terbit setelah punya nama peninjau dan tanggal tinjauan, atau atas keputusan pemilik dengan label "Belum ditinjau tenaga kesehatan". Resep selalu butuh takaran, langkah, dan tekstur; tanpa peninjau, takarannya harus dari sumber resmi.

## Uji

```bash
php artisan test
node --test tests/js/*.mjs
```

## Gambar 3D

Maskot dan benda di `public/gambar` dirender dari `alat/gambar3d/adegan.js` memakai Three.js, lalu disimpan sebagai WebP. Aplikasi tidak memuat Three.js.

Setelah mengubah isi `public/aplikasi` atau `public/gambar`, naikkan `VERSI` di `public/sw.js` supaya ponsel pengguna mengambil versi baru.
