<?php

use App\Services\CampusSettings;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

/*
|--------------------------------------------------------------------------
| Console Routes
|--------------------------------------------------------------------------
|
| This file is where you may define all of your Closure based console
| commands. Each Closure is bound to a command instance allowing a
| simple approach to interacting with each command's IO methods.
|
*/

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('campus:forget-password', function (CampusSettings $settings) {
    $settings->forgetPassword();
    $this->info('The restore password is removed. Set a new one on the Settings page.');
})->purpose('Remove the password of "Restore the original map"');

Artisan::command('admin:create-user {email} {name}', function (string $email, string $name) {
    $password = $this->secret('Password (at least 8 characters)');
    if (strlen((string) $password) < 8 || $password !== $this->secret('Type the password again')) {
        $this->error('The passwords are too short or do not match. Nothing was saved.');

        return 1;
    }

    $user = \App\Models\User::updateOrCreate(['email' => $email], ['name' => $name, 'password' => $password, 'role' => 'Administrator', 'ustatus' => 1]);
    $this->info(($user->wasRecentlyCreated ? 'Created' : 'Updated') . " the admin account {$email}. Sign in at " . route('getLogin'));
})->purpose('Create an admin account for the Campus 3D admin panel, or set a new password for one');

Artisan::command('admin:disable-user {email}', function (string $email) {
    $count = \App\Models\User::where('email', $email)->update(['ustatus' => 2]);
    $count ? $this->info("{$email} can no longer sign in.") : $this->error("There is no account {$email}.");
})->purpose('Stop an admin account from signing in');
