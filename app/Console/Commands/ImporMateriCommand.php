<?php

namespace App\Console\Commands;

use App\Services\ImporMateri;
use Illuminate\Console\Command;
use Illuminate\Validation\ValidationException;

class ImporMateriCommand extends Command
{
    protected $signature = 'materi:impor {berkas}';

    protected $description = 'Mengimpor materi dari file JSON sebagai draf';

    public function handle(ImporMateri $impor): int
    {
        $jalur = $this->argument('berkas');
        if (! is_file($jalur)) {
            $this->error('File tidak ditemukan.');

            return self::FAILURE;
        }
        try {
            $h = $impor->jalankan(file_get_contents($jalur));
        } catch (ValidationException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
        $this->info("{$h['baru']} baru, {$h['berubah']} diperbarui, {$h['tetap']} tidak berubah.");

        return self::SUCCESS;
    }
}
