// Menyimpan kerangka aplikasi supaya tetap terbuka tanpa internet, termasuk halaman tanda bahaya.
// Naikkan VERSI setiap kali isi public/aplikasi atau public/gambar berubah.
const VERSI = 'gt-4';
const KERANGKA = [
  "/",
  "/manifest.webmanifest",
  "/gambar/ikon-192.png",
  "/aplikasi/app.css",
  "/aplikasi/app.js",
  "/aplikasi/inti.js",
  "/aplikasi/simpan.js",
  "/huruf/baloo-2-latin-600-normal.woff2",
  "/huruf/baloo-2-latin-700-normal.woff2",
  "/huruf/plus-jakarta-sans-latin-wght-normal.woff2",
  "/gambar/baca.webp",
  "/gambar/balok.webp",
  "/gambar/bintang.webp",
  "/gambar/bola.webp",
  "/gambar/bubur.webp",
  "/gambar/buku.webp",
  "/gambar/bulan.webp",
  "/gambar/cermin.webp",
  "/gambar/drum.webp",
  "/gambar/gelas.webp",
  "/gambar/hati.webp",
  "/gambar/kain.webp",
  "/gambar/kardus.webp",
  "/gambar/kaus.webp",
  "/gambar/kepala.webp",
  "/gambar/krayon.webp",
  "/gambar/nada.webp",
  "/gambar/perisai.webp",
  "/gambar/peta.webp",
  "/gambar/pin.webp",
  "/gambar/pisang.webp",
  "/gambar/rumah.webp",
  "/gambar/sapa.webp",
  "/gambar/sendok.webp",
  "/gambar/tanaman.webp",
  "/gambar/tidur.webp",
  "/gambar/awan.webp",
  "/gambar/ikan.webp",
  "/gambar/kura.webp",
  "/gambar/mobil.webp",
  "/gambar/pesawat.webp",
  "/gambar/senter.webp",
  "/gambar/sikat.webp",
  "/gambar/topi.webp"
];
addEventListener('install', (e) => { e.waitUntil(caches.open(VERSI).then((c) => c.addAll(KERANGKA.map((u) => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())); });
addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('gt-') && x !== VERSI).map((x) => caches.delete(x)))).then(() => clients.claim())); });
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate' && u.pathname === '/') e.respondWith(fetch(e.request).catch(() => caches.match('/')));
  else if (KERANGKA.includes(u.pathname)) e.respondWith(caches.match(u.pathname).then((r) => r ?? fetch(e.request)));
});
