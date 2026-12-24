@extends('kelola.bingkai')
@section('judul', 'Materi')
@section('isi')
<div class="atas"><h1>Materi</h1><form method="post" action="/kelola/keluar">@csrf<button class="kedua">Keluar</button></form></div>
<p>{{ $jumlah['terbit'] ?? 0 }} terbit, {{ $jumlah['draf'] ?? 0 }} draf.</p>
<div class="kartu"><h2>Impor file JSON</h2><p>Materi baru masuk sebagai draf. Materi kesehatan yang isinya berubah harus ditinjau lagi.</p>
<form method="post" action="/kelola/impor" enctype="multipart/form-data">@csrf
<div><label for="berkas">Pilih file .json</label><input class="berkas" id="berkas" type="file" name="berkas"></div>
<details><summary>Tombol file tidak bisa? Tempel isinya</summary><label>Isi file JSON<textarea name="teks" rows="6" spellcheck="false" autocapitalize="off"></textarea></label></details>
<div><button>Impor</button></div></form></div>
<div class="kartu"><h2>Terbitkan semua aktivitas</h2><p>Hanya aktivitas bermain. Resep dan materi kesehatan tetap harus dibuka satu per satu dan punya peninjau.</p><form method="post" action="/kelola/terbitkan-aktivitas">@csrf<div><button>Saya sudah membaca, terbitkan</button></div></form></div>
<form class="baris" method="get" action="/kelola"><label>Cari judul<input type="search" name="q" value="{{ $f['q'] ?? '' }}"></label>
<label>Jenis<select name="jenis"><option value="">Semua</option>@foreach (\App\Models\Materi::JENIS as $j)<option @selected(($f['jenis'] ?? '') === $j)>{{ $j }}</option>@endforeach</select></label>
<label>Status<select name="status"><option value="">Semua</option>@foreach (['draf', 'terbit'] as $s)<option @selected(($f['status'] ?? '') === $s)>{{ $s }}</option>@endforeach</select></label><button>Saring</button></form>
<div class="kartu gulir"><table><thead><tr><th>Judul</th><th>Jenis</th><th>Usia (bulan)</th><th>Status</th></tr></thead><tbody>
@forelse ($materi as $m)<tr><td><a href="/kelola/materi/{{ $m->id }}">{{ $m->judul }}</a></td><td>{{ $m->jenis }}</td><td>{{ $m->usia_min }}–{{ $m->usia_maks }}</td><td><span class="cap {{ $m->status }}">{{ $m->status }}</span></td></tr>
@empty<tr><td colspan="4">Belum ada materi. Impor file JSON dulu.</td></tr>@endforelse
</tbody></table></div>
<div class="halaman">@if ($materi->previousPageUrl())<a href="{{ $materi->previousPageUrl() }}">Sebelumnya</a>@endif @if ($materi->hasMorePages())<a href="{{ $materi->nextPageUrl() }}">Berikutnya</a>@endif</div>
@endsection
