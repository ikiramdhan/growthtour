<?php

namespace App\Services;

use App\Models\Materi;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ImporMateri
{
    /**
     * Semua materi masuk sebagai draf. Status dan peninjau di dalam file sengaja diabaikan.
     *
     * @return array{baru: int, berubah: int, tetap: int}
     */
    public function jalankan(string $json): array
    {
        $data = json_decode($json, true);
        if (! is_array($data) || ($data['format'] ?? null) !== 'growthtour-materi') {
            throw ValidationException::withMessages(['berkas' => 'File ini bukan materi Growth Tour.']);
        }

        $teks = ['required', 'string', 'max:1000'];
        Validator::make($data, [
            'materi' => ['required', 'array', 'max:2000'],
            'materi.*.kunci' => ['required', 'string', 'max:120', 'regex:/^[a-z0-9-]+$/', 'distinct'],
            'materi.*.jenis' => ['required', Rule::in(Materi::JENIS)],
            'materi.*.judul' => ['required', 'string', 'max:120'],
            'materi.*.usia_min' => ['required', 'integer', 'min:0', 'max:216'],
            'materi.*.usia_maks' => ['required', 'integer', 'min:1', 'max:216'],
            'materi.*.isi' => ['required', 'array'],
            'materi.*.sumber' => ['required', 'array', 'min:1'],
            'materi.*.sumber.*.nama' => $teks,
            'materi.*.sumber.*.url' => ['nullable', 'url:https', 'max:1000'],
            'materi.*.penyusun' => ['required', 'string', 'max:120'],
        ])->validate();

        return DB::transaction(function () use ($data) {
            $hasil = ['baru' => 0, 'berubah' => 0, 'tetap' => 0];
            foreach ($data['materi'] as $i => $baris) {
                self::periksaIsi($baris['jenis'], $baris['isi'], "materi.$i.isi");
                $m = Materi::firstOrNew(['kunci' => $baris['kunci']]);
                if ($m->exists && $m->jenis !== $baris['jenis']) {
                    throw ValidationException::withMessages(['berkas' => "Jenis materi {$baris['kunci']} tidak boleh diganti."]);
                }
                $m->fill(collect($baris)->only(['jenis', 'judul', 'usia_min', 'usia_maks', 'isi', 'sumber', 'penyusun'])->all());
                $hasil[! $m->exists ? 'baru' : ($m->isDirty() ? 'berubah' : 'tetap')]++;
                $m->save();
            }

            return $hasil;
        });
    }

    /** Bentuk isi yang dibutuhkan tampilan aplikasi. */
    public static function periksaIsi(string $jenis, array $isi, string $letak = 'isi'): void
    {
        $teks = ['required', 'string', 'max:2000'];
        $boleh = ['present', 'nullable', 'string', 'max:2000'];
        $aturan = match ($jenis) {
            'aktivitas' => ['latih' => ['required', 'array'], 'latih.*' => $teks, 'tujuan' => $teks, 'menit' => $teks, 'bahan' => ['present', 'array'], 'bahan.*' => $teks, 'langkah' => ['required', 'array'], 'langkah.*' => $teks, 'ucapan' => $teks, 'aman' => $teks, 'mudah' => $teks, 'sulit' => $teks, 'gambar' => $teks],
            'resep' => ['bahan' => ['required', 'array'], 'bahan.*.nama' => $teks, 'bahan.*.takaran' => $boleh, 'alergen' => ['present', 'array'], 'alergen.*' => $teks, 'cek' => $teks, 'langkah' => ['present', 'array'], 'langkah.*' => $teks, 'tekstur' => $boleh, 'pantangan' => $teks, 'gambar' => $teks, 'resmi' => ['nullable', 'string', 'max:200'], 'porsi' => ['nullable', 'integer', 'min:1', 'max:50']],
            'panduan' => ['gambar' => $teks, 'poin' => ['required', 'array'], 'poin.*' => $teks],
            'imunisasi' => ['jadwal' => ['required', 'array'], 'jadwal.*.bulan' => ['required', 'integer', 'min:0', 'max:216'], 'jadwal.*.usia' => $teks, 'jadwal.*.vaksin' => $teks, 'catatan' => $teks],
            'bahaya' => ['urut' => ['required', 'integer'], 'tanda' => ['required', 'array'], 'tanda.*' => $teks],
        };
        $v = Validator::make($isi, $aturan);
        if ($v->fails()) {
            throw ValidationException::withMessages(['isi' => "$letak: ".$v->errors()->first()]);
        }
    }
}
