<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Every account gets a remember token, as the seeded account of misco-app has (new accounts get one in User::booted). */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('users')->whereNull('remember_token')->orWhere('remember_token', '')->orderBy('id')->each(function ($user) {
            DB::table('users')->where('id', $user->id)->update(['remember_token' => Str::random(60)]);
        });
    }

    public function down(): void
    {
        // The tokens are kept: removing them would only sign out "remembered" browsers, and there are none
    }
};
