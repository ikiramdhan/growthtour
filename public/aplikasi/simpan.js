// Semua data anak tinggal di IndexedDB perangkat ini dan tidak pernah dikirim ke server.
const NAMA = 'growthtour', TOKO = ['anak', 'catatan', 'kv'];
let db;
function buka() {
  db ??= new Promise((ok, gagal) => {
    const r = indexedDB.open(NAMA, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('anak', { keyPath: 'id' }); r.result.createObjectStore('catatan', { keyPath: 'id' }).createIndex('anak', 'anak'); r.result.createObjectStore('kv'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => { db = undefined; gagal(r.error); };
  });
  return db;
}
async function kerja(toko, mode, isi) {
  const t = (await buka()).transaction(toko, mode);
  const hasil = isi(t);
  await new Promise((ok, gagal) => { t.oncomplete = ok; t.onerror = t.onabort = () => gagal(t.error); });
  return hasil?.result;
}
export const semua = (toko) => kerja(toko, 'readonly', (t) => t.objectStore(toko).getAll());
export const taruh = (toko, nilai) => kerja(toko, 'readwrite', (t) => { t.objectStore(toko).put(nilai); });
export const buang = (toko, id) => kerja(toko, 'readwrite', (t) => { t.objectStore(toko).delete(id); });
export const kv = { ambil: (k) => kerja('kv', 'readonly', (t) => t.objectStore('kv').get(k)), taruh: (k, v) => kerja('kv', 'readwrite', (t) => { t.objectStore('kv').put(v, k); }) };
export const hapusAnak = (id) => kerja(TOKO, 'readwrite', (t) => {
  t.objectStore('anak').delete(id); t.objectStore('kv').delete(`rencana:${id}`); t.objectStore('kv').delete(`riwayat:${id}`);
  const c = t.objectStore('catatan').index('anak').openCursor(IDBKeyRange.only(id));
  c.onsuccess = () => { if (c.result) { c.result.delete(); c.result.continue(); } };
});
export const kosongkan = () => kerja(TOKO, 'readwrite', (t) => { t.objectStore('anak').clear(); t.objectStore('catatan').clear(); t.objectStore('kv').clear(); });
export const pulihkan = (d) => kerja(TOKO, 'readwrite', (t) => {
  t.objectStore('anak').clear(); t.objectStore('catatan').clear(); t.objectStore('kv').clear();
  d.anak.forEach((a) => t.objectStore('anak').put({ id: a.id, nama: a.nama, bulan: a.bulan, tahun: a.tahun, minggu: a.minggu ?? null }));
  d.catatan.forEach((c) => t.objectStore('catatan').put({ id: c.id, anak: c.anak, tanggal: c.tanggal, waktu: Number(c.waktu) || 0, materi: typeof c.materi === 'string' ? c.materi : null, judul: c.judul, teks: c.teks, hasil: c.hasil || '' }));
});
