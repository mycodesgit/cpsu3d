<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/** The choices made on the Settings page (table campus_settings). */
class CampusSettings
{
    public const DEFAULTS = [
        'share_enabled' => false,          // can others see the map at /campus-3d?
        'share_title' => 'CPSU Campus 3D',
        'share_sites' => [],               // sites that may embed it; empty = every site
        'share_view' => '3d',              // 3d or top
        'share_names' => true,
        'share_moving' => true,
        'share_wheel' => true,             // false: only Ctrl + wheel zooms, so the page around it can scroll
        'share_tour' => false,             // a cinematic tour of the campus that plays in a loop
    ];

    private const PASSWORD = 'restore_password'; // a hash; never part of all()

    public function all(): array
    {
        $saved = DB::table('campus_settings')->whereIn('key', array_keys(self::DEFAULTS))->pluck('value', 'key')
            ->map(fn ($value) => json_decode($value, true))->all();

        return [...self::DEFAULTS, ...$saved];
    }

    public function save(array $values): void
    {
        $values = array_intersect_key($values, self::DEFAULTS);
        DB::transaction(fn () => array_walk($values, fn ($value, $key) => $this->put($key, $value)));
    }

    public function hasPassword(): bool
    {
        return $this->hash() !== null;
    }

    public function checkPassword(string $password): bool
    {
        $hash = $this->hash();

        return $hash !== null && Hash::check($password, $hash);
    }

    public function setPassword(string $password): void
    {
        $this->put(self::PASSWORD, Hash::make($password));
    }

    public function forgetPassword(): void
    {
        DB::table('campus_settings')->where('key', self::PASSWORD)->delete();
    }

    private function hash(): ?string
    {
        $value = DB::table('campus_settings')->where('key', self::PASSWORD)->value('value');

        return $value === null ? null : json_decode($value);
    }

    private function put(string $key, mixed $value): void
    {
        DB::table('campus_settings')->updateOrInsert(['key' => $key], ['value' => json_encode($value), 'updated_at' => now()]);
    }
}
