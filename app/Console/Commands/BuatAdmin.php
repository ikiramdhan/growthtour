<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class BuatAdmin extends Command
{
    protected $signature = 'kelola:admin {email}';

    protected $description = 'Membuat admin panel, atau mengganti kata sandinya';

    public function handle(): int
    {
        $email = $this->argument('email');
        $sandi = $this->secret('Kata sandi (minimal 12 karakter)');
        $v = Validator::make(compact('email', 'sandi'), ['email' => ['required', 'email'], 'sandi' => ['required', 'string', 'min:12']]);
        if ($v->fails()) {
            $this->error($v->errors()->first());

            return self::FAILURE;
        }
        $u = User::firstOrNew(['email' => $email]);
        $u->name = $u->name ?: 'Admin';
        $u->password = Hash::make($sandi);
        $u->save();
        $this->info("Admin $email siap. Masuk lewat /kelola.");

        return self::SUCCESS;
    }
}
