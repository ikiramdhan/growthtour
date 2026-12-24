<?php

// Halaman publik tanpa sesi dan tanpa cookie.
use App\Http\Controllers\MateriController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'app');
Route::view('/privasi', 'privasi');
Route::get('/api/materi', MateriController::class)->middleware('cache.headers:public;max_age=300;etag');
