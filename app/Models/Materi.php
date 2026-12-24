<?php

namespace App\Models;

use DomainException;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Materi extends Model
{
    public const JENIS = ['aktivitas', 'resep', 'panduan', 'imunisasi', 'bahaya'];

    protected $table = 'materi';

    protected $fillable = ['kunci', 'jenis', 'judul', 'usia_min', 'usia_maks', 'isi', 'sumber', 'penyusun', 'peninjau', 'ditinjau_pada', 'tanpa_tinjauan', 'status'];

    protected $attributes = ['status' => 'draf', 'tanpa_tinjauan' => false];

    protected function casts(): array
    {
        return ['isi' => 'array', 'sumber' => 'array', 'usia_min' => 'integer', 'usia_maks' => 'integer', 'ditinjau_pada' => 'date:Y-m-d', 'tanpa_tinjauan' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::saving(function (Materi $m) {
            // Isi yang berubah tanpa tanggal tinjauan baru berarti belum ditinjau lagi.
            if ($m->exists && $m->perluPeninjau() && $m->isDirty(['judul', 'usia_min', 'usia_maks', 'isi', 'sumber']) && ! $m->isDirty(['ditinjau_pada', 'tanpa_tinjauan'])) {
                $m->forceFill(['peninjau' => null, 'ditinjau_pada' => null, 'tanpa_tinjauan' => false, 'status' => 'draf']);
            }
            if ($m->status === 'terbit' && $kurang = $m->kekurangan()) {
                throw new DomainException('Belum bisa terbit: '.implode(', ', $kurang).'.');
            }
        });
    }

    public function perluPeninjau(): bool
    {
        return $this->jenis !== 'aktivitas';
    }

    /** Pemilik boleh menerbitkan tanpa tinjauan, dengan label terbuka di aplikasi. Resep hanya kalau takarannya dari sumber resmi. */
    public function bolehTanpaTinjauan(): bool
    {
        return $this->perluPeninjau() && ($this->jenis !== 'resep' || filled($this->isi['resmi'] ?? null));
    }

    /** @return list<string> */
    public function kekurangan(): array
    {
        $kurang = [];
        if ($this->perluPeninjau() && ! ($this->tanpa_tinjauan && $this->bolehTanpaTinjauan())) {
            if (blank($this->peninjau)) {
                $kurang[] = 'nama peninjau kosong';
            }
            if (blank($this->ditinjau_pada)) {
                $kurang[] = 'tanggal tinjauan kosong';
            }
        }
        if ($this->jenis === 'resep') {
            $bahan = $this->isi['bahan'] ?? [];
            if (! $bahan || collect($bahan)->contains(fn ($b) => blank($b['takaran'] ?? null))) {
                $kurang[] = 'takaran bahan belum lengkap';
            }
            if (blank($this->isi['langkah'] ?? null)) {
                $kurang[] = 'langkah memasak kosong';
            }
            if (blank($this->isi['tekstur'] ?? null)) {
                $kurang[] = 'tekstur kosong';
            }
        }

        return $kurang;
    }

    public function scopeTerbit(Builder $q): void
    {
        $q->where('status', 'terbit')->where(fn (Builder $q) => $q->where('jenis', 'aktivitas')->orWhere(
            fn (Builder $q) => $q->whereNotNull('peninjau')->where('peninjau', '!=', '')->whereNotNull('ditinjau_pada')
        )->orWhere(fn (Builder $q) => $q->where('tanpa_tinjauan', true)));
    }
}
