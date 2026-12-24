<?php

namespace App\Http\Controllers\Kelola;

use App\Http\Controllers\Controller;
use App\Models\Materi;
use App\Services\ImporMateri;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;

class KelolaMateriController extends Controller
{
    public function daftar(Request $r): View
    {
        $f = $r->validate(['jenis' => ['nullable', Rule::in(Materi::JENIS)], 'status' => ['nullable', Rule::in(['draf', 'terbit'])], 'q' => ['nullable', 'string', 'max:100']]);
        $materi = Materi::query()
            ->when($f['jenis'] ?? null, fn ($q, $v) => $q->where('jenis', $v))
            ->when($f['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->when($f['q'] ?? null, fn ($q, $v) => $q->where('judul', 'like', '%'.addcslashes($v, '%_\\').'%'))
            ->orderBy('jenis')->orderBy('usia_min')->orderBy('judul')->paginate(50)->withQueryString();
        $jumlah = Materi::query()->selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status');

        return view('kelola.daftar', compact('materi', 'jumlah', 'f'));
    }

    public function ubah(Materi $materi): View
    {
        return view('kelola.ubah', compact('materi'));
    }

    public function simpan(Request $r, Materi $materi): RedirectResponse
    {
        $data = $r->validate([
            'judul' => ['required', 'string', 'max:120'],
            'usia_min' => ['required', 'integer', 'min:0', 'max:216'],
            'usia_maks' => ['required', 'integer', 'gt:usia_min', 'max:216'],
            'isi' => ['required', 'json', 'max:60000'],
            'peninjau' => ['nullable', 'string', 'max:160'],
            'ditinjau_pada' => ['nullable', 'date_format:Y-m-d', 'before_or_equal:today'],
            'status' => ['required', Rule::in(['draf', 'terbit'])],
        ]);
        $data['tanpa_tinjauan'] = $materi->bolehTanpaTinjauan() && $r->boolean('tanpa_tinjauan');
        $data['isi'] = json_decode($data['isi'], true);
        if (! is_array($data['isi'])) {
            throw ValidationException::withMessages(['isi' => 'Isi harus berupa objek JSON.']);
        }
        ImporMateri::periksaIsi($materi->jenis, $data['isi']);
        $diminta = $data['status'];

        try {
            $materi->fill($data)->save();
        } catch (DomainException $e) {
            throw ValidationException::withMessages(['status' => $e->getMessage()]);
        }
        if ($diminta === 'terbit' && $materi->status !== 'terbit') {
            return redirect("/kelola/materi/{$materi->id}")->with('peringatan', 'Isi berubah, jadi materi kembali menjadi draf. Tinjau lagi, lalu terbitkan ulang.');
        }

        return redirect("/kelola/materi/{$materi->id}")->with('pesan', 'Tersimpan.');
    }

    public function impor(Request $r, ImporMateri $impor): RedirectResponse
    {
        $r->validate(['berkas' => ['nullable', 'required_without:teks', 'file', 'max:4096'], 'teks' => ['nullable', 'string', 'max:4000000']]);
        $h = $impor->jalankan($r->hasFile('berkas') ? $r->file('berkas')->get() : $r->input('teks'));

        return redirect('/kelola')->with('pesan', "Impor selesai: {$h['baru']} baru, {$h['berubah']} diperbarui, {$h['tetap']} tidak berubah. Materi baru masih draf.");
    }

    public function terbitkanAktivitas(): RedirectResponse
    {
        $n = 0;
        Materi::where('jenis', 'aktivitas')->where('status', 'draf')->each(function (Materi $m) use (&$n) {
            $m->update(['status' => 'terbit']);
            $n++;
        });

        return redirect('/kelola')->with('pesan', "$n aktivitas diterbitkan.");
    }
}
