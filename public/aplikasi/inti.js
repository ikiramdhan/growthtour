// Logika murni: tidak menyentuh DOM atau penyimpanan, supaya mudah diuji.
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const POS = [
  [0, 3, '0–3 bulan'], [3, 6, '3–6 bulan'], [6, 9, '6–9 bulan'], [9, 12, '9–12 bulan'], [12, 18, '12–18 bulan'],
  [18, 24, '18–24 bulan'], [24, 36, '2–3 tahun'], [36, 48, '3–4 tahun'], [48, 60, '4–5 tahun'], [60, 73, '5–6 tahun'],
].map(([min, maks, nama]) => ({ min, maks, nama }));
export const USIA_MAKS = 72;

const dua = (n) => String(n).padStart(2, '0');
export const kunciTanggal = (d) => `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
export const tanggalPanjang = (kunci) => {
  const [y, m, h] = kunci.split('-').map(Number);
  return `${HARI[new Date(y, m - 1, h).getDay()]}, ${h} ${BULAN[m - 1]}`;
};

export const usiaBulan = (anak, kini) => (kini.getFullYear() - anak.tahun) * 12 + (kini.getMonth() + 1 - anak.bulan);

// Usia koreksi dipakai untuk aktivitas saja, sampai 24 bulan (Kemenkes, Juknis Bayi Kecil).
export function usiaAktivitas(anak, kini) {
  const u = usiaBulan(anak, kini);
  if (!anak.minggu || anak.minggu >= 37 || u >= 24) return u;
  return Math.max(0, Math.floor(u - (40 - anak.minggu) / 4.345));
}

export function teksUsia(bulan) {
  if (bulan < 1) return 'baru lahir';
  if (bulan < 24) return `${bulan} bulan`;
  const t = Math.floor(bulan / 12), s = bulan % 12;
  return s ? `${t} tahun ${s} bulan` : `${t} tahun`;
}

export const posUntuk = (bulan) => POS.findIndex((p) => bulan >= p.min && bulan < p.maks);
export const cocokUsia = (materi, bulan) => bulan >= materi.usia_min && bulan < materi.usia_maks;

function acak(teks) {
  let h = 2166136261;
  for (const c of teks) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

// Yang paling lama tidak muncul didahulukan, lalu diusahakan melatih kemampuan berbeda.
export function pilihHarian(aktivitas, riwayat, benih, jumlah = 3) {
  const urut = [...aktivitas].sort((a, b) => (riwayat[a.kunci] ?? '').localeCompare(riwayat[b.kunci] ?? '') || acak(benih + a.kunci) - acak(benih + b.kunci));
  const hasil = [];
  const ambil = (syarat) => { for (const x of urut) if (hasil.length < jumlah && !hasil.includes(x) && syarat(x)) hasil.push(x); };
  const terlama = riwayat[urut[jumlah - 1]?.kunci] ?? '';
  const latih = new Set();
  ambil((x) => (riwayat[x.kunci] ?? '') <= terlama && !latih.has(x.isi.latih[0]) && latih.add(x.isi.latih[0]));
  ambil(() => true);
  return hasil.map((x) => x.kunci);
}

export function gantiSatu(rencana, posisi, aktivitas, riwayat, benih) {
  const calon = aktivitas.filter((x) => !rencana.includes(x.kunci));
  if (!calon.length) return rencana;
  const [baru] = pilihHarian(calon, riwayat, benih, 1);
  return rencana.map((k, i) => (i === posisi ? baru : k));
}

export function periksaAnak({ nama, bulan, tahun, minggu }, kini) {
  if (!nama.trim()) return 'Isi nama panggilan dulu.';
  const u = usiaBulan({ bulan, tahun }, kini);
  if (u < 0) return 'Bulan lahirnya belum lewat. Periksa lagi, ya.';
  if (minggu && (minggu < 22 || minggu > 36)) return 'Usia kandungan harus antara 22 dan 36 minggu.';
  return '';
}

const baris = (t) => t.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
export function buatKalender(anak, jadwal, kini) {
  const u = usiaBulan(anak, kini);
  const acara = jadwal.filter((j) => j.bulan > u).map((j) => {
    const mulai = new Date(anak.tahun, anak.bulan - 1 + j.bulan, 1), akhir = new Date(mulai); akhir.setDate(2);
    const t = (d) => kunciTanggal(d).replaceAll('-', '');
    return ['BEGIN:VEVENT', `UID:${anak.id}-${j.bulan}-${acak(j.vaksin)}@growthtour`, `DTSTAMP:${t(kini)}T000000Z`, `DTSTART;VALUE=DATE:${t(mulai)}`, `DTEND;VALUE=DATE:${t(akhir)}`,
      `SUMMARY:${baris(`Imunisasi ${anak.nama}: ${j.vaksin}`)}`, `DESCRIPTION:${baris(`Jadwal usia ${j.usia}. Tanyakan tanggal pastinya ke posyandu atau puskesmas.`)}`, 'END:VEVENT'].join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Growth Tour//ID', ...acara, 'END:VCALENDAR', ''].join('\r\n');
}

export function periksaCadangan(d) {
  const teks = (x, n) => typeof x === 'string' && x.length <= n;
  const tgl = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
  if (d?.format !== 'growthtour-cadangan' || !Array.isArray(d.anak) || !Array.isArray(d.catatan)) return false;
  return d.anak.every((a) => teks(a.id, 60) && teks(a.nama, 40) && Number.isInteger(a.bulan) && a.bulan >= 1 && a.bulan <= 12 && Number.isInteger(a.tahun) && (a.minggu == null || Number.isInteger(a.minggu)))
    && d.catatan.every((c) => teks(c.id, 60) && teks(c.anak, 60) && tgl(c.tanggal) && teks(c.judul, 120) && teks(c.teks, 2000) && [undefined, null, '', 'bantu', 'bisa'].includes(c.hasil));
}
