@extends('kelola.bingkai')
@section('judul', $materi->judul)
@section('isi')
<p><a href="/kelola">Kembali ke daftar</a></p>
<h1>{{ $materi->judul }}</h1>
<p><span class="cap {{ $materi->status }}">{{ $materi->status }}</span> {{ $materi->jenis }}</p>
@if ($materi->kekurangan())<p class="salah">Belum bisa terbit: {{ implode(', ', $materi->kekurangan()) }}.</p>@endif
<form class="kartu" method="post" action="/kelola/materi/{{ $materi->id }}">@csrf @method('put')
<label>Judul<input name="judul" value="{{ old('judul', $materi->judul) }}" maxlength="120" required></label>
<div class="baris"><label>Usia mulai (bulan)<input type="number" name="usia_min" value="{{ old('usia_min', $materi->usia_min) }}" min="0" max="216" required></label><label>Sampai sebelum (bulan)<input type="number" name="usia_maks" value="{{ old('usia_maks', $materi->usia_maks) }}" min="1" max="216" required></label></div>
<label>Isi (JSON)<textarea name="isi" rows="22" spellcheck="false" required>{{ old('isi', json_encode($materi->isi, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) }}</textarea></label>
<div class="baris"><label>Peninjau, nama dan profesi<input name="peninjau" value="{{ old('peninjau', $materi->peninjau) }}" maxlength="160" placeholder="Isi hanya kalau benar sudah ditinjau"></label><label>Tanggal tinjauan<input type="date" name="ditinjau_pada" value="{{ old('ditinjau_pada', $materi->ditinjau_pada?->format('Y-m-d')) }}"></label></div>
@if ($materi->bolehTanpaTinjauan())<label class="centang"><input type="checkbox" name="tanpa_tinjauan" value="1" @checked(old('tanpa_tinjauan', $materi->tanpa_tinjauan))>Terbitkan tanpa tinjauan. Label “Belum ditinjau tenaga kesehatan” akan tampil di aplikasi.</label>@endif
<label>Status<select name="status">@foreach (['draf', 'terbit'] as $s)<option @selected(old('status', $materi->status) === $s)>{{ $s }}</option>@endforeach</select></label>
<div><button>Simpan</button></div></form>
<div class="kartu"><h2>Sumber</h2><ul>@foreach ($materi->sumber as $s)<li>@if (! empty($s['url']))<a href="{{ $s['url'] }}" target="_blank" rel="noopener noreferrer">{{ $s['nama'] }}</a>@else{{ $s['nama'] }}@endif</li>@endforeach</ul></div>
@endsection
