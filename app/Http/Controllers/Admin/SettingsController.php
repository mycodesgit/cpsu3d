<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\CampusSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use PDOException;

class SettingsController extends Controller
{
    public function __construct(private CampusSettings $settings)
    {
    }

    public function edit(Request $request): View
    {
        try {
            $settings = $this->settings->all();
            $hasPassword = $this->settings->hasPassword();
            $ready = true;
        } catch (PDOException $e) {
            report($e);
            [$settings, $hasPassword, $ready] = [CampusSettings::DEFAULTS, false, false];
        }

        $host = $request->getHost();
        $isPublic = ! in_array($host, ['localhost', '::1'], true) && ! str_ends_with($host, '.local') && ! str_ends_with($host, '.test')
            && (! filter_var($host, FILTER_VALIDATE_IP) || filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE));

        return view('pages.admin.settings', compact('settings', 'hasPassword', 'ready', 'isPublic'));
    }

    public function share(Request $request): RedirectResponse|JsonResponse
    {
        $data = $request->validateWithBag('share', [
            'share_title' => ['required', 'string', 'max:120'],
            'share_view' => ['required', Rule::in(['3d', 'top'])],
            'share_sites' => ['nullable', 'string', 'max:2000'],
        ]);
        $data['share_sites'] = $this->sites($data['share_sites'] ?? '');
        foreach (['share_enabled', 'share_names', 'share_moving', 'share_wheel', 'share_tour'] as $switch) {
            $data[$switch] = $request->boolean($switch);
        }

        // The page saves without reloading (AJAX): it shows the cleaned-up list of sites and the link card from this
        return $this->store($request, fn () => $this->settings->save($data), 'Sharing settings saved', [
            'share_enabled' => $data['share_enabled'],
            'share_title' => $data['share_title'],
            'share_sites' => implode("\n", $data['share_sites']),
        ]);
    }

    public function password(Request $request): RedirectResponse|JsonResponse
    {
        $data = $request->validateWithBag('password', [
            'current_password' => ['nullable', 'string', 'max:200'],
            'password' => ['required', 'string', 'min:6', 'max:72', 'confirmed'],
        ]);

        return $this->store($request, function () use ($data) {
            if ($this->settings->hasPassword() && ! $this->settings->checkPassword($data['current_password'] ?? '')) {
                throw ValidationException::withMessages(['current_password' => 'The current password is wrong.'])->errorBag('password');
            }
            $this->settings->setPassword($data['password']);
        }, 'Restore password saved', ['has_password' => true]);
    }

    /** One site per line: "cpsu.edu.ph", "https://www.cpsu.edu.ph/news" or "*.cpsu.edu.ph". Only the site itself is kept. */
    private function sites(string $text): array
    {
        $sites = [];
        foreach (preg_split('/[\s,]+/', strtolower($text), -1, PREG_SPLIT_NO_EMPTY) as $line) {
            // These end up in a response header, so nothing but a plain address may pass
            if (! preg_match('#^(https?://)?((?:\*\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*(?::\d{1,5})?)(?:[/?\#].*)?$#', $line, $m)) {
                throw ValidationException::withMessages(['share_sites' => "\"{$line}\" is not a website address. Write it like www.cpsu.edu.ph."])->errorBag('share');
            }
            $sites[] = $m[1] . $m[2];
        }

        return array_values(array_unique($sites));
    }

    /** Saves, then answers the page's AJAX call with JSON (or, without JavaScript, goes back to the page) */
    private function store(Request $request, callable $action, string $message, array $saved = []): RedirectResponse|JsonResponse
    {
        try {
            $action();
        } catch (PDOException $e) {
            report($e);
            $error = 'Not saved: the settings table is missing. Run: php artisan migrate';

            return $request->expectsJson() ? response()->json(['message' => $error], 500) : back()->with('error', $error);
        }

        return $request->expectsJson()
            ? response()->json(['message' => $message, 'saved' => $saved])
            : redirect()->route('admin.settings')->with('success', $message);
    }
}
