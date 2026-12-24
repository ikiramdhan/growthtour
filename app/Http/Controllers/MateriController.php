<?php

namespace App\Http\Controllers;

use App\Models\Materi;
use Illuminate\Http\JsonResponse;

class MateriController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $materi = Materi::terbit()->orderBy('usia_min')->orderBy('id')
            ->get(['kunci', 'jenis', 'judul', 'usia_min', 'usia_maks', 'isi', 'sumber', 'penyusun', 'peninjau', 'ditinjau_pada', 'tanpa_tinjauan'])
            ->reject(fn (Materi $m) => $m->kekurangan() !== [])->values()->makeHidden('tanpa_tinjauan');

        return response()->json(['materi' => $materi], options: JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
