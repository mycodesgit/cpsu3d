<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveCampusRequest;
use App\Services\CampusMap;
use App\Services\CampusSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;
use PDOException;

class CampusController extends Controller
{
    private const NO_DATABASE = 'The database is not ready. Check the DB_ settings in .env, then run: php artisan migrate';

    public function __construct(private CampusMap $map)
    {
    }

    public function dashboard(): View
    {
        try {
            $counts = $this->map->counts();
        } catch (PDOException $e) {
            report($e);
            $counts = null;
        }

        return view('pages.admin.dashboard', ['counts' => $counts]);
    }

    public function index(): View
    {
        return view('pages.admin.campus.index');
    }

    /** Without a database the default map is still shown, so the editor can be tried out. */
    public function objects(): JsonResponse
    {
        try {
            return response()->json(['database' => true, 'objects' => $this->map->all()]);
        } catch (PDOException $e) {
            report($e);

            return response()->json(['database' => false, 'message' => self::NO_DATABASE, 'objects' => $this->map->defaults()]);
        }
    }

    public function save(SaveCampusRequest $request): JsonResponse
    {
        $data = $request->validated();

        return $this->write(fn () => $this->map->save($data['objects'], $data['deleted']));
    }

    /** Deletes everything that was added, so it asks for the password from the Settings page */
    public function restore(Request $request, CampusSettings $settings): JsonResponse
    {
        $password = $request->validate(['password' => ['nullable', 'string', 'max:200']])['password'] ?? '';

        try {
            if (! $settings->hasPassword()) {
                return response()->json(['message' => 'Set a restore password on the Settings page first.'], 403);
            }
            if (! $settings->checkPassword($password)) {
                return response()->json(['message' => 'Wrong password. The map was not changed.'], 403);
            }
        } catch (PDOException $e) {
            report($e);

            return response()->json(['message' => self::NO_DATABASE], 503);
        }

        return $this->write(fn () => $this->map->restoreDefaults());
    }

    private function write(callable $action): JsonResponse
    {
        try {
            $action();
        } catch (PDOException $e) {
            report($e);

            return response()->json(['message' => self::NO_DATABASE], 503);
        }

        return response()->json(['saved' => true]);
    }
}
