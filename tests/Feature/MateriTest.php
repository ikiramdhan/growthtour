<?php

namespace Tests\Feature;

use App\Models\Materi;
use App\Models\User;
use App\Services\ImporMateri;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class MateriTest extends TestCase
{
    use RefreshDatabase;

    private function baris(string $jenis = 'aktivitas', array $lain = []): array
    {
        $isi = [
            'aktivitas' => ['latih' => ['Bahasa'], 'tujuan' => 'T', 'menit' => '5 menit', 'bahan' => [], 'langkah' => ['A'], 'ucapan' => 'U', 'aman' => 'Aman', 'mudah' => 'M', 'sulit' => 'S', 'gambar' => 'bola'],
            'resep' => ['bahan' => [['nama' => 'Beras', 'takaran' => '']], 'alergen' => [], 'cek' => 'C', 'langkah' => [], 'tekstur' => '', 'pantangan' => 'P', 'gambar' => 'bubur'],
            'bahaya' => ['urut' => 1, 'tanda' => ['Kejang']],
        ][$jenis];

        return array_merge(['kunci' => "$jenis-1", 'jenis' => $jenis, 'judul' => "Judul $jenis", 'usia_min' => 6, 'usia_maks' => 9, 'isi' => $isi, 'sumber' => [['nama' => 'S', 'url' => 'https://contoh.id']], 'penyusun' => 'GT'], $lain);
    }

    private function berkas(array ...$b): string
    {
        return json_encode(['format' => 'growthtour-materi', 'versi' => 1, 'materi' => $b]);
    }

    public function test_halaman_publik_tanpa_cookie(): void
    {
        foreach (['/', '/privasi', '/api/materi'] as $u) {
            $this->get($u)->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff')->assertHeaderMissing('Set-Cookie');
        }
    }

    public function test_impor_selalu_menjadi_draf_dan_mengabaikan_peninjau(): void
    {
        app(ImporMateri::class)->jalankan($this->berkas($this->baris('bahaya', ['status' => 'terbit', 'peninjau' => 'Palsu', 'ditinjau_pada' => '2026-01-01'])));
        $m = Materi::sole();
        $this->assertSame(['draf', null, null], [$m->status, $m->peninjau, $m->ditinjau_pada]);
        $this->getJson('/api/materi')->assertOk()->assertJsonCount(0, 'materi');
    }

    public function test_materi_kesehatan_tidak_bisa_terbit_tanpa_peninjau(): void
    {
        $m = Materi::create($this->baris('bahaya'));
        $this->assertThrows(fn () => $m->update(['status' => 'terbit']), DomainException::class);
        $m->refresh()->update(['status' => 'terbit', 'peninjau' => 'Bidan A', 'ditinjau_pada' => '2026-12-24']);
        $this->getJson('/api/materi')->assertJsonPath('materi.0.peninjau', 'Bidan A')->assertJsonPath('materi.0.ditinjau_pada', '2026-12-24');
    }

    public function test_api_tetap_menyaring_walau_status_diubah_langsung_di_database(): void
    {
        Materi::create($this->baris('resep'));
        Materi::query()->update(['status' => 'terbit']);
        $this->getJson('/api/materi')->assertJsonCount(0, 'materi');
    }

    public function test_resep_butuh_takaran_langkah_dan_tekstur(): void
    {
        $m = Materi::create($this->baris('resep'));
        $m->fill(['peninjau' => 'Ahli gizi', 'ditinjau_pada' => '2026-12-24', 'status' => 'terbit']);
        $this->assertThrows(fn () => $m->save(), DomainException::class);
        $isi = $m->isi;
        $isi['bahan'][0]['takaran'] = 'contoh uji';
        $isi['langkah'] = ['Masak'];
        $isi['tekstur'] = 'Halus';
        $m->isi = $isi;
        $m->save();
        $this->assertSame('terbit', $m->fresh()->status);
    }

    public function test_perubahan_isi_mencabut_tinjauan(): void
    {
        $impor = app(ImporMateri::class);
        $impor->jalankan($this->berkas($this->baris('bahaya')));
        Materi::sole()->update(['peninjau' => 'Bidan A', 'ditinjau_pada' => '2026-12-24', 'status' => 'terbit']);
        $this->assertSame(1, $impor->jalankan($this->berkas($this->baris('bahaya')))['tetap']);
        $this->assertSame('terbit', Materi::sole()->status);
        $impor->jalankan($this->berkas($this->baris('bahaya', ['isi' => ['urut' => 1, 'tanda' => ['Lain']]])));
        $this->assertSame(['draf', null], [Materi::sole()->status, Materi::sole()->peninjau]);
    }

    public function test_file_impor_rusak_ditolak_utuh(): void
    {
        foreach (['bukan json', '{}', $this->berkas($this->baris(), $this->baris('bahaya', ['isi' => ['urut' => 1]])), $this->berkas($this->baris('aktivitas', ['sumber' => [['nama' => 'x', 'url' => 'javascript:alert(1)']]]))] as $j) {
            $this->assertThrows(fn () => app(ImporMateri::class)->jalankan($j), ValidationException::class);
        }
        $this->assertSame(0, Materi::count());
    }

    public function test_panel_terkunci_untuk_tamu(): void
    {
        $m = Materi::create($this->baris());
        $this->get('/kelola')->assertRedirect('/kelola/masuk');
        $this->put("/kelola/materi/{$m->id}")->assertRedirect('/kelola/masuk');
        $this->post('/kelola/terbitkan-aktivitas')->assertRedirect('/kelola/masuk');
        $this->assertSame('draf', $m->fresh()->status);
    }

    public function test_masuk_dan_batas_percobaan(): void
    {
        $u = User::factory()->create(['password' => 'sandi-yang-benar']);
        $this->post('/kelola/masuk', ['email' => $u->email, 'password' => 'sandi-yang-benar'])->assertRedirect('/kelola');
        $this->assertAuthenticatedAs($u);
        $this->post('/kelola/keluar')->assertRedirect('/kelola/masuk');
        for ($i = 0; $i < 5; $i++) {
            $this->post('/kelola/masuk', ['email' => $u->email, 'password' => 'salah'])->assertSessionHasErrors('email');
        }
        $this->post('/kelola/masuk', ['email' => $u->email, 'password' => 'salah'])->assertTooManyRequests();
    }

    public function test_alur_admin(): void
    {
        $this->actingAs(User::factory()->create());
        $f = UploadedFile::fake()->createWithContent('m.json', $this->berkas($this->baris(), $this->baris('bahaya')));
        $this->post('/kelola/impor', ['berkas' => $f])->assertRedirect('/kelola')->assertSessionHas('pesan');
        $this->post('/kelola/terbitkan-aktivitas')->assertRedirect('/kelola');
        $this->assertSame(['aktivitas'], Materi::where('status', 'terbit')->pluck('jenis')->all());
        $this->get('/kelola?jenis=bahaya')->assertOk()->assertSee('Judul bahaya')->assertDontSee('Judul aktivitas');
        $b = Materi::firstWhere('jenis', 'bahaya');
        $this->get("/kelola/materi/{$b->id}")->assertOk()->assertSee('nama peninjau kosong');
        $data = ['judul' => $b->judul, 'usia_min' => 6, 'usia_maks' => 9, 'isi' => json_encode($b->isi), 'status' => 'terbit'];
        $this->put("/kelola/materi/{$b->id}", $data)->assertSessionHasErrors('status');
        $this->put("/kelola/materi/{$b->id}", $data + ['peninjau' => 'Bidan A', 'ditinjau_pada' => '2020-01-01'])->assertSessionHasNoErrors();
        $this->assertSame('terbit', $b->fresh()->status);
        $this->put("/kelola/materi/{$b->id}", array_merge($data, ['judul' => 'Baru', 'peninjau' => 'Bidan A', 'ditinjau_pada' => '2020-01-01']))->assertSessionHas('peringatan');
        $this->assertSame('draf', $b->fresh()->status);
    }

    public function test_impor_lewat_teks_tempel(): void
    {
        $this->actingAs(User::factory()->create());
        $this->post('/kelola/impor', [])->assertSessionHasErrors('berkas');
        $this->post('/kelola/impor', ['teks' => $this->berkas($this->baris())])->assertSessionHasNoErrors();
        $this->assertSame(1, Materi::count());
    }

    public function test_terbit_tanpa_tinjauan_hanya_untuk_selain_resep(): void
    {
        $b = Materi::create($this->baris('bahaya'));
        $b->update(['status' => 'terbit', 'tanpa_tinjauan' => true]);
        $r = Materi::create($this->baris('resep'));
        $this->assertThrows(fn () => $r->update(['status' => 'terbit', 'tanpa_tinjauan' => true]), DomainException::class);
        Materi::where('jenis', 'resep')->update(['status' => 'terbit', 'tanpa_tinjauan' => true]);
        $this->getJson('/api/materi')->assertJsonCount(1, 'materi')->assertJsonPath('materi.0.peninjau', null);
        $b->fresh()->update(['judul' => 'Berubah']);
        $this->assertSame('draf', $b->fresh()->status);
        $this->actingAs(User::factory()->create());
        $data = ['judul' => 'Berubah', 'usia_min' => 6, 'usia_maks' => 9, 'isi' => json_encode($b->isi), 'status' => 'terbit', 'tanpa_tinjauan' => '1'];
        $this->put("/kelola/materi/{$b->id}", $data)->assertSessionHasNoErrors();
        $this->assertSame('terbit', $b->fresh()->status);
        $this->put("/kelola/materi/{$r->id}", array_merge($data, ['isi' => json_encode($r->isi)]))->assertSessionHasErrors('status');
    }

    public function test_resep_resmi_yang_lengkap_boleh_terbit_tanpa_tinjauan(): void
    {
        app(ImporMateri::class)->jalankan(file_get_contents(database_path('materi/resep-dan-pembaruan-kemenkes.json')));
        Materi::create($this->baris('resep'));
        $lengkap = $this->baris('resep', ['kunci' => 'resep-karangan']);
        $lengkap['isi'] = array_merge($lengkap['isi'], ['bahan' => [['nama' => 'Beras', 'takaran' => '1 g']], 'langkah' => ['Masak'], 'tekstur' => 'Halus']);
        Materi::create($lengkap);
        $this->artisan('materi:terbitkan-tanpa-tinjauan')->assertSuccessful();
        $this->assertSame(14, Materi::where('jenis', 'resep')->where('status', 'terbit')->count());
        $this->getJson('/api/materi')->assertJsonCount(18, 'materi');
    }

    public function test_aktivitas_tambahan_bisa_diimpor_dan_diterbitkan(): void
    {
        $this->artisan('materi:impor', ['berkas' => database_path('materi/aktivitas-tambahan-1.json')])->assertSuccessful();
        $this->assertSame(80, Materi::where('status', 'draf')->count());

        $this->artisan('materi:terbitkan-tanpa-tinjauan')->assertSuccessful();
        $this->assertSame(0, Materi::where('status', 'terbit')->count());

        $this->artisan('materi:terbitkan-tanpa-tinjauan', ['--aktivitas' => true])->assertSuccessful();
        $this->assertCount(80, $this->getJson('/api/materi')->assertOk()->json('materi'));
    }
}
