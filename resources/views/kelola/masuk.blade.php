@extends('kelola.bingkai')
@section('judul', 'Masuk')
@section('kelas', 'sempit')
@section('isi')
<h1>Kelola Growth Tour</h1>
<form method="post" action="/kelola/masuk">@csrf
<label>Email<input type="email" name="email" value="{{ old('email') }}" autocomplete="username" required></label>
<label>Kata sandi<input type="password" name="password" autocomplete="current-password" required></label>
<button>Masuk</button></form>
@endsection
