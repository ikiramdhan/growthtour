<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('materi', function (Blueprint $table) {
            $table->id();
            $table->string('kunci', 120)->unique();
            $table->string('jenis', 20)->index();
            $table->string('judul', 120);
            $table->unsignedSmallInteger('usia_min');
            $table->unsignedSmallInteger('usia_maks');
            // longText, bukan json: MySQL mengurutkan ulang kunci JSON sehingga perubahan isi sulit dideteksi.
            $table->longText('isi');
            $table->longText('sumber');
            $table->string('penyusun', 120);
            $table->string('peninjau', 160)->nullable();
            $table->date('ditinjau_pada')->nullable();
            $table->string('status', 10)->default('draf')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('materi');
    }
};
