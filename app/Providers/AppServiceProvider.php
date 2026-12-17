<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Serve livewire.js relative to the app's base URL so it also works from a subfolder.
        // Livewire only registers livewire.js in debug mode and livewire.min.js otherwise.
        config(['livewire.asset_url' => url(config('app.debug') ? 'livewire/livewire.js' : 'livewire/livewire.min.js')]);
    }
}
