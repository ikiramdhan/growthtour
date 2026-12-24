// Jalankan: node --test tests/js
import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../../public/aplikasi/inti.js';

const d = (y, m, h = 24) => new Date(y, m - 1, h);
const akt = Array.from({ length: 7 }, (_, i) => ({ kunci: `a${i}`, usia_min: 6, usia_maks: 9, isi: { latih: [i % 3 ? 'gerak' : 'bahasa'] } }));

test('usia dan pos', () => {
  const a = { bulan: 5, tahun: 2026 };
  assert.equal(I.usiaBulan(a, d(2026, 12)), 7);
  assert.equal(I.POS[I.posUntuk(7)].nama, '6–9 bulan');
  assert.equal(I.posUntuk(72), 9); assert.equal(I.posUntuk(73), -1); assert.equal(I.posUntuk(-1), -1);
  assert.equal(I.teksUsia(0), 'baru lahir'); assert.equal(I.teksUsia(36), '3 tahun'); assert.equal(I.teksUsia(40), '3 tahun 4 bulan');
});
test('usia koreksi hanya untuk prematur sampai 24 bulan', () => {
  assert.equal(I.usiaAktivitas({ bulan: 5, tahun: 2026, minggu: 32 }, d(2026, 12)), 5);
  assert.equal(I.usiaAktivitas({ bulan: 12, tahun: 2026, minggu: 30 }, d(2026, 12)), 0);
  assert.equal(I.usiaAktivitas({ bulan: 12, tahun: 2024, minggu: 30 }, d(2026, 12)), 24);
  assert.equal(I.usiaAktivitas({ bulan: 5, tahun: 2026, minggu: null }, d(2026, 12)), 7);
});
test('semua aktivitas muncul sebelum ada yang berulang', () => {
  const r = {}, muncul = [];
  for (let h = 1; h <= 3; h++) { const p = I.pilihHarian(akt, r, `x${h}`); assert.equal(new Set(p).size, 3); p.forEach((k) => { r[k] = `2026-12-0${h}`; }); muncul.push(...p); }
  assert.equal(new Set(muncul.slice(0, 7)).size, 7);
});
test('memilih dan mengganti dengan stok sedikit', () => {
  assert.deepEqual(I.pilihHarian([], {}, 'x'), []);
  assert.equal(I.pilihHarian(akt.slice(0, 2), {}, 'x').length, 2);
  assert.deepEqual(I.gantiSatu(['a0', 'a1'], 0, akt.slice(0, 2), {}, 'x'), ['a0', 'a1']);
  const g = I.gantiSatu(['a0', 'a1', 'a2'], 1, akt, {}, 'x'); assert.equal(g[0], 'a0'); assert.equal(g[2], 'a2'); assert.ok(!['a0', 'a1', 'a2'].includes(g[1]));
});
test('isian anak ditolak kalau salah', () => {
  assert.ok(I.periksaAnak({ nama: ' ', bulan: 1, tahun: 2026 }, d(2026, 12)));
  assert.ok(I.periksaAnak({ nama: 'A', bulan: 1, tahun: 2027 }, d(2026, 12)));
  assert.equal(I.periksaAnak({ nama: 'A', bulan: 12, tahun: 2026 }, d(2026, 12)), '');
});
test('kalender hanya memuat jadwal mendatang dan meloloskan koma', () => {
  const k = I.buatKalender({ id: 'i', nama: 'Na,ya', bulan: 5, tahun: 2026 }, [{ bulan: 2, usia: '2 bulan', vaksin: 'X' }, { bulan: 9, usia: '9 bulan', vaksin: 'MR, IPV' }], d(2026, 12));
  assert.equal(k.match(/BEGIN:VEVENT/g).length, 1); assert.match(k, /DTSTART;VALUE=DATE:20270201/); assert.match(k, /Na\\,ya: MR\\, IPV/);
});
test('cadangan rusak ditolak', () => {
  const b = { format: 'growthtour-cadangan', anak: [{ id: '1', nama: 'A', bulan: 1, tahun: 2026, minggu: null }], catatan: [{ id: 'c', anak: '1', tanggal: '2026-12-24', judul: 'J', teks: '', hasil: '' }] };
  assert.equal(I.periksaCadangan(b), true);
  for (const x of [null, {}, { ...b, format: 'z' }, { ...b, anak: [{ id: '1', nama: 'A', bulan: 13, tahun: 2026 }] }, { ...b, catatan: [{ ...b.catatan[0], tanggal: '<b>' }] }]) assert.equal(I.periksaCadangan(x), false);
});
