<?php

use App\Http\Controllers\Admin\CampusController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\SharedCampusController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::get('/', function () {
    return view('welcome');
});

// The view-only map, also inside other websites. Without session or cookies: visitors do not need them.
Route::withoutMiddleware([
    \App\Http\Middleware\EncryptCookies::class,
    \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
    \Illuminate\Session\Middleware\StartSession::class,
    \Illuminate\View\Middleware\ShareErrorsFromSession::class,
    \App\Http\Middleware\VerifyCsrfToken::class,
])->group(function () {
    Route::get('/campus-3d', [SharedCampusController::class, 'show'])->name('campus.shared');
    Route::get('/campus-3d/objects', [SharedCampusController::class, 'objects'])->name('campus.shared.objects');
});

// Admin panel. No login yet: add the 'auth' middleware to this group before putting the site online.
Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [CampusController::class, 'dashboard'])->name('dashboard');

    Route::get('/campus', [CampusController::class, 'index'])->name('campus.index');
    Route::get('/campus/objects', [CampusController::class, 'objects'])->name('campus.objects');
    Route::post('/campus/objects', [CampusController::class, 'save'])->name('campus.save');
    Route::post('/campus/restore', [CampusController::class, 'restore'])->middleware('throttle:10,1')->name('campus.restore');

    Route::get('/settings', [SettingsController::class, 'edit'])->name('settings');
    Route::post('/settings/share', [SettingsController::class, 'share'])->name('settings.share');
    Route::post('/settings/password', [SettingsController::class, 'password'])->middleware('throttle:10,1')->name('settings.password');
});
