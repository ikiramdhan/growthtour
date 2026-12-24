import * as I from './inti.js';
import * as S from './simpan.js';

const layar = document.getElementById('layar'), menu = document.getElementById('menu'), kabar = document.getElementById('kabar');
const st = { anak: [], aktif: null, materi: [], cari: '', jenis: 'semua', usia: null, bahaya: null, gagal: false };

// Templat HTML yang selalu meloloskan nilai; hanya hasil html`` yang dianggap aman.
class Aman { constructor(s) { this.s = s; } toString() { return this.s; } }
const lolos = (v) => v instanceof Aman ? v.s : Array.isArray(v) ? v.map(lolos).join('') : v == null || v === false ? '' : String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const html = (t, ...v) => new Aman(t.reduce((a, s, i) => a + s + (i < v.length ? lolos(v[i]) : ''), ''));

const IKON = {
  kembali: 'M15 5l-7 7 7 7', lanjut: 'M9 5l7 7-7 7', ganti: 'M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5', cek: 'M5 12.5l4.500 4.500L19 7.500', awas: 'M12 3.500l9.500 16.500h-19zM12 10v4.500M12 17.200v.1',
  telepon: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2A17 17 0 0 1 3 5c0-1 1-2 2-2z', tambah: 'M12 5v14M5 12h14', buang: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', ubah: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', gembok: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', jam: 'M12 7v5l3 2M12 3a9 9 0 1 0 .01 0z',
};
const ikon = (n, k = 22) => html`<svg class="ikon" width="${k}" height="${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IKON[n]}"/></svg>`;
const gambar = (n, k = '', alt = '') => html`<img class="${k}" src="/gambar/${/^[a-z]+$/.test(n || '') ? n : 'bintang'}.webp" alt="${alt}" decoding="async">`;
const WARNA = { aktivitas: ['ungu', 'jingga', 'hijau', 'biru', 'kuning'] };
const warna = (m) => WARNA.aktivitas[[...m.kunci].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];

const kini = () => new Date();
const anak = () => st.anak.find((a) => a.id === st.aktif) ?? st.anak[0];
const jenis = (j) => st.materi.filter((m) => m.jenis === j);
const cari = (k) => st.materi.find((m) => m.kunci === k);
const usia = () => I.usiaAktivitas(anak(), kini());
const cocok = (j, u = usia()) => jenis(j).filter((m) => I.cocokUsia(m, u));
const idBaru = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
let jeda; function beri(teks) { kabar.textContent = teks; kabar.classList.add('tampil'); clearTimeout(jeda); jeda = setTimeout(() => kabar.classList.remove('tampil'), 3200); }

const tombolBahaya = () => html`<a class="pil bahaya" href="#/bahaya">${ikon('awas', 18)}Tanda bahaya</a>`;
const kepalaTab = (judul, img) => html`<header class="kepala-tab"><div class="baris"><span></span>${tombolBahaya()}</div><div class="judul-tab"><h1>${judul}</h1>${gambar(img, 'maskot-tab')}</div></header>`;
const kepalaIsi = (ke, img, w) => html`<div class="sampul ${w}"><div class="baris"><a class="bulat" href="${ke}" aria-label="Kembali">${ikon('kembali')}</a>${tombolBahaya()}</div>${gambar(img, 'benda')}</div>`;
const sumber = (m) => html`<details class="sumber${m.peninjau ? '' : ' belum'}"><summary>${m.peninjau ? 'Sudah ditinjau, lihat sumber' : `Belum ditinjau ${m.jenis === 'aktivitas' ? 'guru PAUD' : 'tenaga kesehatan'}, lihat sumber`}</summary><p>Disusun oleh ${m.penyusun}.${m.peninjau && ` Ditinjau oleh ${m.peninjau}${m.ditinjau_pada ? `, ${m.ditinjau_pada}` : ''}.`}</p><ul>${m.sumber.map((s) => html`<li>${s.url && /^https:\/\//.test(s.url) ? html`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.nama}</a>` : s.nama}</li>`)}</ul></details>`;
const dsa = () => html`<p class="dsa">Ini panduan umum. Untuk lebih lengkapnya, konsultasikan dengan dokter spesialis anak (DSA), apalagi kalau anak punya alergi, lahir prematur, atau berat badannya sulit naik.</p>`;
const terkunci = (teks) => html`<div class="kartu terkunci">${gambar('tidur', 'kecil')}<div><strong>Sedang disiapkan</strong><p>${teks}</p></div></div>`;

async function rencanaHari(a) {
  const hari = I.kunciTanggal(kini()), pilihan = cocok('aktivitas'), sah = new Set(pilihan.map((m) => m.kunci));
  let r = await S.kv.ambil(`rencana:${a.id}`); const riwayat = (await S.kv.ambil(`riwayat:${a.id}`)) ?? {};
  if (r?.hari !== hari || r.isi.some((k) => !sah.has(k)) || (!r.isi.length && pilihan.length)) {
    r = { hari, isi: I.pilihHarian(pilihan, riwayat, a.id + hari), selesai: [] };
    r.isi.forEach((k) => { riwayat[k] = hari; });
    await S.kv.taruh(`rencana:${a.id}`, r); await S.kv.taruh(`riwayat:${a.id}`, riwayat);
  }
  return { r, riwayat, pilihan };
}
const tandaiSelesai = async (a, kunci) => { const { r } = await rencanaHari(a); if (r.isi.includes(kunci) && !r.selesai.includes(kunci)) { r.selesai.push(kunci); await S.kv.taruh(`rencana:${a.id}`, r); } };

function jalur(u) {
  const i = I.posUntuk(u); if (i < 0) return '';
  const awal = Math.min(Math.max(i - 1, 0), I.POS.length - 3);
  return html`<ol class="jalur" aria-label="Perjalanan usia">${I.POS.slice(awal, awal + 3).map((p, n) => { const x = awal + n; return html`<li class="${x < i ? 'lewat' : x === i ? 'kini' : ''}"${x === i ? new Aman(' aria-current="step"') : ''}><span class="titik">${x < i ? ikon('cek', 14) : x === i ? gambar('pin') : ''}</span>${p.nama}</li>`; })}</ol>`;
}

const H = {
  async anak(id) {
    const a = st.anak.find((x) => x.id === id), d = kini(), baru = !st.anak.length, th = d.getFullYear();
    return html`<div class="perkenalan">${baru ? html`<div class="langit"><p class="merek">Growth Tour</p>${gambar('sapa', 'maskot-besar', 'Kura-kura kecil melambaikan tangan')}</div>` : html`<div class="baris"><a class="bulat" href="#/profil" aria-label="Kembali">${ikon('kembali')}</a></div>`}
    <form id="form-anak" data-id="${a?.id ?? ''}" novalidate><h1>${a ? 'Ubah profil' : baru ? 'Halo! Siapa yang mau tumbuh bareng?' : 'Tambah anak'}</h1><p class="redup">Supaya aktivitas dan panduannya pas dengan usianya.</p>
    <label>Nama panggilan<input name="nama" maxlength="40" autocomplete="off" value="${a?.nama ?? ''}" required></label>
    <div class="dua"><label>Bulan lahir<select name="bulan">${I.BULAN.map((b, n) => html`<option value="${n + 1}"${n + 1 === (a?.bulan ?? d.getMonth() + 1) ? new Aman(' selected') : ''}>${b}</option>`)}</select></label>
    <label>Tahun lahir<select name="tahun">${Array.from({ length: 8 }, (_, n) => th - n).map((t) => html`<option${t === (a?.tahun ?? th) ? new Aman(' selected') : ''}>${t}</option>`)}</select></label></div>
    <label class="centang"><input type="checkbox" name="prematur"${a?.minggu ? new Aman(' checked') : ''}>Lahir prematur, sebelum 37 minggu</label>
    <label id="kotak-minggu"${a?.minggu ? '' : new Aman(' hidden')}>Usia kandungan saat lahir<select name="minggu">${Array.from({ length: 15 }, (_, n) => 22 + n).map((m) => html`<option value="${m}"${m === (a?.minggu ?? 34) ? new Aman(' selected') : ''}>${m} minggu</option>`)}</select></label>
    <p class="salah" role="alert"></p><button class="utama">${a ? 'Simpan' : 'Mulai perjalanan'}</button><p class="kecil redup tengah">Data ini hanya disimpan di ponsel ini. Tidak perlu daftar akun.</p></form></div>`;
  },
  async ini() {
    const a = anak(), asli = I.usiaBulan(a, kini()), u = usia(), { r } = await rencanaHari(a);
    const makan = a.minggu && asli < 24 ? [] : cocok('resep', asli), idem = makan[kini().getDate() % (makan.length || 1)];
    const imun = jenis('imunisasi')[0]?.isi.jadwal.find((j) => j.bulan > asli);
    const n = r.selesai.length, total = r.isi.length;
    return html`<header class="rumah"><div class="baris"><a class="pil anak" href="#/profil" aria-label="Profil anak: ${a.nama}">${gambar('kepala')}<span>${a.nama}</span></a>${tombolBahaya()}</div>
      <div class="sapa"><div><h1>Halo, ${a.nama}!</h1><p>${I.teksUsia(asli)}</p></div></div>${jalur(u)}</header>
    <main class="isi">
      ${total ? html`<section class="hari"><div><h2>${n === total ? 'Hebat, semua selesai!' : 'Main bareng hari ini'}</h2><p>${n === total ? 'Sampai jumpa besok.' : 'Pilih satu saja juga cukup.'}</p><div class="ruas" role="img" aria-label="${n} dari ${total} selesai">${r.isi.map((_, x) => html`<i class="${x < n ? 'isi-ruas' : ''}"></i>`)}<b>${n}/${total}</b></div></div>${gambar(n === total ? 'sapa' : 'peta', 'maskot-hari')}</section>
      <div class="daftar">${r.isi.map((k, x) => { const m = cari(k), ok = r.selesai.includes(k); return html`<div class="kartu baris-akt"><a href="#/materi/${k}"><span class="ubin ${warna(m)}">${gambar(m.isi.gambar)}</span><span class="teks"><strong>${m.judul}</strong><small>${m.isi.latih.join(', ')}</small><small class="tebal">${m.isi.menit}</small></span></a>${ok ? html`<span class="bulat selesai" role="img" aria-label="Selesai">${ikon('cek')}</span>` : html`<button class="bulat polos" data-ganti="${x}" aria-label="Ganti ${m.judul}">${ikon('ganti')}</button>`}</div>`; })}</div>`
      : u > I.USIA_MAKS ? html`<div class="kartu kosong">${gambar('baca', 'maskot-kosong')}<h2>${a.nama} sudah besar!</h2><p>Aktivitas Growth Tour saat ini untuk anak sampai usia 6 tahun. Catatannya tetap tersimpan.</p></div>`
      : html`<div class="kartu kosong">${gambar('tidur', 'maskot-kosong')}<h2>${st.gagal ? 'Materi belum termuat' : 'Aktivitas sedang disiapkan'}</h2><p>${st.gagal ? 'Sambungkan ke internet, lalu coba lagi.' : 'Mampir lagi nanti, ya.'}</p>${st.gagal && html`<button class="utama" data-muat>Coba lagi</button>`}</div>`}
      <nav class="pintas" aria-label="Pintasan"><a href="#/jelajah/aktivitas">${gambar('bola')}Aktivitas</a><a href="#/jelajah/resep">${gambar('bubur')}MPASI</a><a href="#/panduan">${gambar('perisai')}Panduan</a></nav>
      ${idem && html`<section><h2>Ide makan</h2><a class="kartu makan" href="#/materi/${idem.kunci}"><span class="teks"><strong>${idem.judul}</strong><small>${idem.isi.alergen.length ? `Mengandung ${idem.isi.alergen.join(', ').toLowerCase()}` : idem.isi.tekstur}</small></span>${gambar(idem.isi.gambar)}</a></section>`}
      ${imun && html`<section><h2>Imunisasi berikutnya</h2><a class="kartu tautan" href="#/panduan"><span class="teks"><strong>Usia ${imun.usia}</strong><small>${imun.vaksin}</small></span>${ikon('lanjut')}</a></section>`}
    </main>`;
  },
  async materi(kunci) {
    const m = cari(kunci); if (!m) return H.hilang();
    if (m.jenis === 'resep') return html`${kepalaIsi('#/jelajah/resep', m.isi.gambar, 'kuning')}<main class="isi baca"><div><h1>${m.judul}</h1><p class="tebal">${m.usia_min >= 24 ? '2–5 tahun' : `${m.usia_min}–${m.usia_maks - 1} bulan`}</p><p>${m.isi.tekstur}</p></div>
      ${m.isi.alergen.length > 0 && html`<section class="kotak merah"><h2>Mengandung ${m.isi.alergen.join(', ').toLowerCase()}</h2><p>Kenalkan tiap bahan ini sendiri-sendiri dulu. Kalau anak punya eksem atau alergi, tanya dokter sebelum mulai.</p></section>`}
      <section><h2>Bahan${m.isi.porsi && ` untuk ${m.isi.porsi} porsi`}</h2><ul class="bahan">${m.isi.bahan.map((b) => html`<li><strong>${b.nama}</strong><span>${b.takaran}</span></li>`)}</ul>${m.isi.resmi && html`<p class="kecil redup asal">Takaran dari ${m.isi.resmi}.</p>`}</section><section><h2>Caranya</h2><ol class="langkah">${m.isi.langkah.map((l) => html`<li>${l}</li>`)}</ol></section>
      <section class="kotak ungu"><h2>Perhatikan</h2><p>${m.isi.cek} ${m.isi.pantangan}</p></section><section><h2>Saat menyuapi</h2><p>Anak duduk tegak dan selalu diawasi. Berhenti kalau ia berpaling atau menutup mulut.</p></section>${dsa()}${sumber(m)}</main>`;
    if (m.jenis !== 'aktivitas') return H.hilang();
    const { r } = await rencanaHari(anak()), hari = I.kunciTanggal(kini());
    const c = (await S.semua('catatan')).find((x) => x.anak === anak().id && x.materi === kunci && x.tanggal === hari), sudah = !!c || r.selesai.includes(kunci);
    return html`${kepalaIsi('#/', m.isi.gambar, warna(m))}<main class="isi baca"><div><h1>${m.judul}</h1><p class="tebal">${m.isi.menit} · ${I.POS[I.posUntuk(m.usia_min)].nama}</p><p>${m.isi.tujuan}</p></div>
      ${m.isi.bahan.length > 0 && html`<section><h2>Siapkan</h2><ul class="cip">${m.isi.bahan.map((b) => html`<li>${b}</li>`)}</ul></section>`}
      <section><h2>Caranya</h2><ol class="langkah">${m.isi.langkah.map((l) => html`<li>${l}</li>`)}</ol></section>
      <section class="ucap">${gambar('kepala')}<div><h2>Coba bilang</h2><p>“${m.isi.ucapan}”</p></div></section>
      <section class="kotak merah"><h2>Jaga tetap aman</h2><p>${m.isi.aman}</p></section>
      <section class="dua rata"><div class="kotak hijau"><h2>Lebih mudah</h2><p>${m.isi.mudah}</p></div><div class="kotak kuning"><h2>Lebih sulit</h2><p>${m.isi.sulit}</p></div></section>
      ${sudah ? html`<section class="hasil" data-kunci="${kunci}"><h2>Bagaimana tadi?</h2><div class="dua"><button data-hasil="bantu" aria-pressed="${c?.hasil === 'bantu'}">Perlu dibantu</button><button data-hasil="bisa" aria-pressed="${c?.hasil === 'bisa'}">Sudah bisa</button></div><label>Catatan, kalau mau<textarea id="cerita" rows="2" maxlength="2000" placeholder="Tadi ${anak().nama}…">${c?.teks ?? ''}</textarea></label><button class="utama" data-simpan-hasil>Simpan catatan</button></section>` : html`<button class="utama" data-selesai="${kunci}">Tandai selesai</button>`}
      ${sumber(m)}</main>`;
  },
  async jelajah(j) {
    if (['semua', 'aktivitas', 'resep'].includes(j)) st.jenis = j;
    const kini_ = I.posUntuk(usia()); if (st.usia == null) st.usia = kini_ < 0 ? 'semua' : String(kini_);
    return html`${kepalaTab('Jelajah', 'peta')}<main class="isi"><label class="cari">Cari aktivitas, resep, atau bahan<input id="cari" type="search" value="${st.cari}" placeholder="Misalnya sendok" autocomplete="off"></label>
      <div class="saring"><div class="tab3">${[['semua', 'Semua'], ['aktivitas', 'Aktivitas'], ['resep', 'Resep']].map(([k, n]) => html`<button data-jenis="${k}" aria-pressed="${st.jenis === k}">${n}</button>`)}</div><label>Usia<select id="usia"><option value="semua">Semua usia</option>${I.POS.map((p, i) => html`<option value="${i}"${st.usia === String(i) ? new Aman(' selected') : ''}>${p.nama}</option>`)}</select></label></div><div id="hasil-cari" aria-live="polite">${hasilCari()}</div></main>`;
  },
  async panduan() {
    const a = anak(), u = I.usiaBulan(a, kini()), im = jenis('imunisasi')[0], p = jenis('panduan').filter((m) => u >= m.usia_min && u < m.usia_maks), lain = jenis('panduan').filter((m) => !p.includes(m));
    const depan = im?.isi.jadwal.filter((j) => j.bulan >= u) ?? [];
    const butir = (m) => html`<details class="kartu lipat"><summary><span class="ubin ${warna(m)}">${gambar(m.isi.gambar)}</span><strong>${m.judul}</strong></summary><ul>${m.isi.poin.map((x) => html`<li>${x}</li>`)}</ul>${sumber(m)}</details>`;
    return html`${kepalaTab('Panduan', 'baca')}<main class="isi"><section><h2>Imunisasi ${a.nama}</h2>${im ? html`<div class="kartu imun">${depan.length ? html`<ul>${depan.map((j, n) => html`<li class="${n ? '' : 'dekat'}"><strong>${j.usia}</strong><span>${j.vaksin}</span></li>`)}</ul><button class="garis" data-kalender>Simpan ke kalender ponsel</button>` : html`<p>Jadwal sampai usia 18 bulan sudah lewat. Imunisasi berikutnya diberikan saat usia sekolah.</p>`}<p class="kecil redup">${im.isi.catatan}</p>${sumber(im)}</div>` : terkunci('Jadwal imunisasi tampil setelah dicek tenaga kesehatan. Sementara ini, ikuti jadwal di Buku KIA atau tanya posyandu.')}</section>
      <section><h2>Sehari-hari</h2>${p.length || lain.length ? html`<div class="daftar">${p.map(butir)}</div>${lain.length > 0 && html`<h3>Untuk usia lain</h3><div class="daftar">${lain.map(butir)}</div>`}` : terkunci('Panduan tidur, menyusui, dan tantrum tampil setelah dicek tenaga kesehatan.')}</section>${dsa()}</main>`;
  },
  async bahaya() {
    const d = jenis('bahaya').sort((x, y) => x.isi.urut - y.isi.urut), bayi = st.anak.length && I.usiaBulan(anak(), kini()) < 1;
    const pilih = d.find((m) => m.kunci === st.bahaya) ?? d.find((m) => m.isi.urut === (bayi ? 1 : 2)) ?? d[0];
    return html`<header class="darurat"><a class="bulat" href="#/" aria-label="Kembali">${ikon('kembali')}</a><h1>${d.length ? 'Ada salah satu tanda ini? Pergi sekarang.' : 'Anak tampak gawat? Pergi sekarang.'}</h1><a class="telepon" href="tel:119">${ikon('telepon', 26)}Telepon 119</a><p>atau langsung ke IGD terdekat</p></header>
      <main class="isi">${pilih ? html`<div class="tab3 putih">${d.map((m) => html`<button data-bahaya="${m.kunci}" aria-pressed="${m === pilih}">${m.judul}</button>`)}</div><ul class="tanda">${pilih.isi.tanda.map((t) => html`<li>${t}</li>`)}</ul><p class="redup">Daftar ini tidak lengkap. Kalau Anda khawatir, tetap periksakan. Untuk penjelasan lengkap, tanyakan ke dokter spesialis anak (DSA), atau bidan dan dokter kandungan untuk ibu nifas.</p>${sumber(pilih)}` : html`<div class="kartu kosong"><h2>Jangan menunggu kalau khawatir</h2><p>Daftar tanda bahaya sedang dicek tenaga kesehatan. Sementara ini, lihat halaman tanda bahaya di Buku KIA, atau langsung ke fasilitas kesehatan.</p></div>`}</main>`;
  },
  async catatan() {
    const a = anak(), c = (await S.semua('catatan')).filter((x) => x.anak === a.id).sort((x, y) => y.tanggal.localeCompare(x.tanggal) || y.waktu - x.waktu);
    const label = { bantu: 'Perlu dibantu', bisa: 'Sudah bisa' };
    return html`${kepalaTab('Catatan', 'sapa')}<main class="isi"><form id="form-catatan" class="kartu tulis"><label>Ada cerita apa hari ini?<textarea name="teks" rows="3" maxlength="2000" placeholder="${a.nama} tertawa waktu…"></textarea></label><button class="utama">Simpan catatan</button></form>
      <section><h2>Perjalanan ${a.nama}</h2>${c.length ? html`<ol class="riwayat">${c.map((x) => html`<li class="${x.hasil || 'cerita'}"><small>${I.tanggalPanjang(x.tanggal)}</small><strong>${x.judul}</strong>${x.hasil && html`<span class="cap ${x.hasil}">${label[x.hasil]}</span>`}${x.teks && html`<p>${x.teks}</p>`}<button class="bulat polos" data-hapus-catatan="${x.id}" aria-label="Hapus catatan ${x.judul}">${ikon('buang', 18)}</button></li>`)}</ol>` : html`<div class="kartu kosong">${gambar('tanaman', 'maskot-kosong')}<p>Belum ada catatan. Selesaikan satu aktivitas atau tulis cerita pertama.</p></div>`}</section>
      <section class="kotak hijau"><h2>Jaga catatan tetap aman</h2><p>Catatan hanya ada di ponsel ini. Buat cadangan sebelum ganti ponsel atau menghapus data browser.</p><button class="garis" data-cadangan>Unduh file cadangan</button></section></main>`;
  },
  async profil() {
    return html`<div class="baris atas"><a class="bulat" href="#/" aria-label="Kembali">${ikon('kembali')}</a>${tombolBahaya()}</div><main class="isi"><h1>Anak dan data</h1><div class="daftar">${st.anak.map((a) => html`<div class="kartu orang"><button data-pilih="${a.id}" aria-pressed="${a.id === anak().id}">${gambar('kepala')}<span class="teks"><strong>${a.nama}</strong><small>${I.teksUsia(I.usiaBulan(a, kini()))}${a.minggu ? `, lahir ${a.minggu} minggu` : ''}</small></span></button><a class="bulat polos" href="#/anak/${a.id}" aria-label="Ubah ${a.nama}">${ikon('ubah', 20)}</a><button class="bulat polos" data-hapus-anak="${a.id}" aria-label="Hapus ${a.nama}">${ikon('buang', 20)}</button></div>`)}</div><a class="garis" href="#/anak">${ikon('tambah', 20)}Tambah anak</a>
      <section class="kartu data"><h2>Data di ponsel ini</h2><p>Nama, usia, dan catatan anak tidak dikirim ke server kami.</p><button class="garis" data-cadangan>Unduh file cadangan</button><label class="garis unggah">Pulihkan dari cadangan<input id="pulih" type="file" accept="application/json,.json"></label><button class="garis merah" data-hapus-semua>Hapus semua data</button></section><section class="kecil redup"><h2>Tentang Growth Tour</h2><p>Gratis dan tanpa iklan. Materi disusun dengan bantuan AI dari sumber yang dicantumkan, dan bukan pengganti pemeriksaan tenaga kesehatan.</p><p><a href="/privasi">Kebijakan privasi</a></p></section></main>`;
  },
  hilang: async () => html`<div class="baris atas"><a class="bulat" href="#/" aria-label="Kembali">${ikon('kembali')}</a></div><main class="isi"><div class="kartu kosong">${gambar('tidur', 'maskot-kosong')}<h1>Halaman tidak ditemukan</h1><a class="utama" href="#/">Ke Hari Ini</a></div></main>`,
};

function hasilCari() {
  const q = st.cari.trim().toLowerCase(), p = st.usia === 'semua' ? null : I.POS[Number(st.usia)];
  const h = st.materi.filter((m) => (st.jenis === 'semua' ? ['aktivitas', 'resep'].includes(m.jenis) : m.jenis === st.jenis) && (!p || (m.usia_min < p.maks && m.usia_maks > p.min))
    && [m.judul, ...(m.isi.latih ?? []), ...m.isi.bahan.map((b) => b.nama ?? b)].join(' ').toLowerCase().includes(q));
  if (!h.length) return st.jenis === 'resep' && !jenis('resep').length ? terkunci('Resep MPASI tampil setelah takarannya disetujui ahli gizi.') : html`<div class="kartu kosong">${gambar('tidur', 'maskot-kosong')}<p>Tidak ada yang cocok. Coba kata atau usia lain.</p></div>`;
  return html`<p class="redup kecil">${h.length} hasil</p><div class="petak">${h.map((m) => html`<a class="kartu" href="#/materi/${m.kunci}"><span class="ubin ${warna(m)}">${gambar(m.isi.gambar)}</span><strong>${m.judul}</strong><small>${m.jenis === 'resep' ? (m.isi.alergen.length ? `Mengandung ${m.isi.alergen.join(', ').toLowerCase()}` : 'Resep') : m.isi.menit}</small></a>`)}</div>`;
}

let nomor = 0;
async function tampil(gulir = true) {
  const n = ++nomor, [, h = '', ...arg] = location.hash.split('/'), nama = h || 'ini';
  if (!st.anak.length && !['bahaya', 'anak'].includes(nama)) { location.replace('#/anak'); return; }
  const isi = await (Object.hasOwn(H, nama) ? H[nama](...arg.map(decodeURIComponent)) : H.hilang());
  if (n !== nomor) return;
  layar.innerHTML = String(isi); layar.dataset.h = nama;
  const tab = ['ini', 'jelajah', 'panduan', 'catatan'].includes(nama); menu.hidden = !tab;
  menu.querySelectorAll('a').forEach((x) => (x.dataset.tab === nama ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
  const j = layar.querySelector('h1'); document.title = `${j?.textContent ?? 'Growth Tour'} · Growth Tour`;
  if (gulir) { scrollTo(0, 0); if (j && document.body.dataset.jalan) { j.tabIndex = -1; j.focus({ preventScroll: true }); } } document.body.dataset.jalan = '1';
}

const unduh = (nama, isi, tipe) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: tipe })); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
const muatAnak = async () => { st.anak = (await S.semua('anak')).sort((a, b) => a.nama.localeCompare(b.nama)); st.aktif = (await S.kv.ambil('aktif')) ?? st.anak[0]?.id; };
async function catatHasil(kunci, ubah) {
  const a = anak(), hari = I.kunciTanggal(kini()), ada = (await S.semua('catatan')).find((x) => x.anak === a.id && x.materi === kunci && x.tanggal === hari);
  await S.taruh('catatan', { ...(ada ?? { id: idBaru(), anak: a.id, tanggal: hari, waktu: Date.now(), materi: kunci, judul: cari(kunci).judul, teks: '', hasil: '' }), ...ubah });
}

document.addEventListener('click', async (e) => {
  const t = e.target.closest('button'); if (!t || t.type === 'submit' && t.form) return; const d = t.dataset;
  if (d.ganti != null) { const a = anak(), { r, riwayat, pilihan } = await rencanaHari(a), lama = r.isi[d.ganti]; r.isi = I.gantiSatu(r.isi, Number(d.ganti), pilihan, riwayat, a.id + Date.now()); if (r.isi[d.ganti] === lama) return beri('Belum ada pilihan lain untuk usia ini.'); riwayat[r.isi[d.ganti]] = r.hari; await S.kv.taruh(`rencana:${a.id}`, r); await S.kv.taruh(`riwayat:${a.id}`, riwayat); await tampil(false); layar.querySelector(`[data-ganti="${d.ganti}"]`)?.focus(); }
  else if (d.selesai) { await tandaiSelesai(anak(), d.selesai); await catatHasil(d.selesai, {}); await tampil(false); beri('Hore, selesai!'); layar.querySelector('.hasil')?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  else if (d.hasil) { t.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === t))); await catatHasil(t.closest('.hasil').dataset.kunci, { hasil: d.hasil, teks: document.getElementById('cerita').value.trim() }); beri('Tersimpan.'); }
  else if ('simpanHasil' in d) { await catatHasil(t.closest('.hasil').dataset.kunci, { teks: document.getElementById('cerita').value.trim() }); beri('Catatan tersimpan.'); location.hash = '#/'; }
  else if (d.jenis) { st.jenis = d.jenis; layar.querySelectorAll('[data-jenis]').forEach((b) => b.setAttribute('aria-pressed', String(b === t))); document.getElementById('hasil-cari').innerHTML = String(hasilCari()); }
  else if (d.bahaya) { st.bahaya = d.bahaya; await tampil(false); layar.querySelector('[data-bahaya][aria-pressed="true"]')?.focus(); }
  else if (d.pilih) { st.aktif = d.pilih; st.usia = null; await S.kv.taruh('aktif', d.pilih); location.hash = '#/'; }
  else if (d.hapusCatatan) { if (confirm('Hapus catatan ini?')) { await S.buang('catatan', d.hapusCatatan); await tampil(false); } }
  else if (d.hapusAnak) { const a = st.anak.find((x) => x.id === d.hapusAnak); if (confirm(`Hapus ${a.nama} dan semua catatannya? Ini tidak bisa dibatalkan.`)) { await S.hapusAnak(a.id); await muatAnak(); if (!st.anak.some((x) => x.id === st.aktif)) st.aktif = st.anak[0]?.id; await tampil(); } }
  else if ('hapusSemua' in d) { if (confirm('Hapus semua anak dan catatan dari ponsel ini? Ini tidak bisa dibatalkan.')) { await S.kosongkan(); await muatAnak(); location.hash = '#/anak'; } }
  else if ('cadangan' in d) { unduh(`growthtour-cadangan-${I.kunciTanggal(kini())}.json`, JSON.stringify({ format: 'growthtour-cadangan', versi: 1, anak: st.anak, catatan: await S.semua('catatan') }, null, 1), 'application/json'); beri('File cadangan diunduh. Simpan di tempat aman.'); }
  else if ('kalender' in d) unduh('imunisasi-growthtour.ics', I.buatKalender(anak(), jenis('imunisasi')[0].isi.jadwal, kini()), 'text/calendar');
  else if ('muat' in d) { await muatMateri(); await tampil(); }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, d = new FormData(f);
  if (f.id === 'form-anak') {
    const a = { id: f.dataset.id || idBaru(), nama: d.get('nama').trim(), bulan: Number(d.get('bulan')), tahun: Number(d.get('tahun')), minggu: d.get('prematur') ? Number(d.get('minggu')) : null };
    const salah = I.periksaAnak(a, kini()); f.querySelector('.salah').textContent = salah; if (salah) { if (!a.nama) f.elements.nama.focus(); return; }
    await S.taruh('anak', a); await S.kv.taruh('aktif', a.id); st.usia = null; await muatAnak(); navigator.storage?.persist?.(); location.hash = '#/';
  } else if (f.id === 'form-catatan') {
    const teks = d.get('teks').trim(); if (!teks) return f.elements.teks.focus();
    await S.taruh('catatan', { id: idBaru(), anak: anak().id, tanggal: I.kunciTanggal(kini()), waktu: Date.now(), materi: null, judul: 'Cerita hari ini', teks, hasil: '' }); await tampil(false); beri('Catatan tersimpan.');
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'cari') { st.cari = e.target.value; document.getElementById('hasil-cari').innerHTML = String(hasilCari()); } });
document.addEventListener('change', async (e) => {
  const t = e.target;
  if (t.name === 'prematur') document.getElementById('kotak-minggu').hidden = !t.checked;
  else if (t.id === 'usia') { st.usia = t.value; document.getElementById('hasil-cari').innerHTML = String(hasilCari()); }
  else if (t.id === 'pulih' && t.files[0]) {
    try { if (t.files[0].size > 5e6) throw 0; const d = JSON.parse(await t.files[0].text()); if (!I.periksaCadangan(d)) throw 0; if (confirm(`Ganti data di ponsel ini dengan cadangan berisi ${d.anak.length} anak dan ${d.catatan.length} catatan?`)) { await S.pulihkan(d); await muatAnak(); st.usia = null; beri('Cadangan dipulihkan.'); await tampil(); } } catch { beri('File itu bukan cadangan Growth Tour.'); }
    t.value = '';
  }
});

async function muatMateri() {
  try {
    const r = await fetch('/api/materi', { headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error(r.status);
    st.materi = (await r.json()).materi; st.gagal = false; await S.kv.taruh('materi', st.materi);
  } catch { st.materi = (await S.kv.ambil('materi')) ?? []; st.gagal = !st.materi.length; }
}

addEventListener('hashchange', () => tampil());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
try {
  await muatAnak(); st.materi = (await S.kv.ambil('materi')) ?? [];
  if (st.materi.length) { await tampil(); muatMateri(); } else { await muatMateri(); await tampil(); }
} catch {
  layar.innerHTML = String(html`<main class="isi"><div class="kartu kosong"><h1>Penyimpanan ponsel tidak bisa dibuka</h1><p>Growth Tour menyimpan data di ponsel ini. Coba buka tanpa mode penyamaran.</p><a class="telepon" href="tel:119">Darurat? Telepon 119</a></div></main>`);
}
