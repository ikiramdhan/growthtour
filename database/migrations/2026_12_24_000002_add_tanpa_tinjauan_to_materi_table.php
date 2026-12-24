<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('materi', fn (Blueprint $table) => $table->boolean('tanpa_tinjauan')->default(false)->after('ditinjau_pada'));
    }

    public function down(): void
    {
        Schema::table('materi', fn (Blueprint $table) => $table->dropColumn('tanpa_tinjauan'));
    }
};
