<?php

namespace App\Console\Commands;

use App\Models\Materi;
use DomainException;
use Illuminate\Console\Command;

class TerbitkanLengkap extends Command
{
    protected $signature = 'materi:terbitkan-tanpa-tinjauan {--aktivitas : Terbitkan draf aktivitas, bukan materi kesehatan}';

    protected $description = 'Menerbitkan draf yang lengkap atas keputusan pemilik, dengan label belum ditinjau';

    public function handle(): int
    {
        $lewat = 0;
        foreach (Materi::where('jenis', $this->option('aktivitas') ? '=' : '!=', 'aktivitas')->where('status', 'draf')->get() as $m) {
            try {
                $m->update(['tanpa_tinjauan' => $m->bolehTanpaTinjauan(), 'status' => 'terbit']);
                $this->line("terbit: {$m->judul}");
            } catch (DomainException) {
                $lewat++;
            }
        }
        $this->info("$lewat draf dilewati karena belum lengkap.");

        return self::SUCCESS;
    }
}
