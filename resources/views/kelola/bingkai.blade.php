<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>@yield('judul') · Kelola Growth Tour</title><link rel="icon" href="/gambar/ikon-192.png"><link rel="stylesheet" href="/aplikasi/halaman.css"></head>
<body><main class="@yield('kelas')">
@if (session('pesan'))<p class="pesan" role="status">{{ session('pesan') }}</p>@endif
@if (session('peringatan'))<p class="salah" role="alert">{{ session('peringatan') }}</p>@endif
@if ($errors->any())<div class="salah" role="alert">@foreach ($errors->all() as $e)<div>{{ $e }}</div>@endforeach</div>@endif
@yield('isi')
</main></body></html>
