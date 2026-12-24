<?php

use App\Http\Controllers\Kelola\KelolaMateriController;
use App\Http\Controllers\Kelola\MasukController;
use Illuminate\Support\Facades\Route;

Route::prefix('kelola')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('/masuk', [MasukController::class, 'form'])->name('login');
        Route::post('/masuk', [MasukController::class, 'masuk'])->middleware('throttle:6,1');
    });
    Route::middleware('auth')->group(function () {
        Route::post('/keluar', [MasukController::class, 'keluar']);
        Route::get('/', [KelolaMateriController::class, 'daftar']);
        Route::post('/impor', [KelolaMateriController::class, 'impor']);
        Route::post('/terbitkan-aktivitas', [KelolaMateriController::class, 'terbitkanAktivitas']);
        Route::get('/materi/{materi}', [KelolaMateriController::class, 'ubah']);
        Route::put('/materi/{materi}', [KelolaMateriController::class, 'simpan']);
    });
});
