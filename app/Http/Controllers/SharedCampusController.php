<?php

namespace App\Http\Controllers;

use App\Services\CampusMap;
use App\Services\CampusSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use PDOException;

/** The view-only map for visitors and other websites. Switched on, and limited to certain sites, on the Settings page. */
class SharedCampusController extends Controller
{
    public function __construct(private CampusSettings $settings)
    {
    }

    public function show(): Response
    {
        $settings = $this->settings();
        if (! $settings) {
            return response()->view('pages.campus-shared-off', [], 404);
        }

        $response = response()->view('pages.campus-shared', ['settings' => $settings]);
        if ($settings['share_sites']) {
            $response->header('Content-Security-Policy', "frame-ancestors 'self' " . implode(' ', $settings['share_sites']));
        }

        return $response;
    }

    public function objects(CampusMap $map): JsonResponse
    {
        abort_unless((bool) $this->settings(), 404);

        return response()->json(['database' => true, 'objects' => $map->all()])->header('Cache-Control', 'public, max-age=60');
    }

    /** null when sharing is off */
    private function settings(): ?array
    {
        try {
            $settings = $this->settings->all();
        } catch (PDOException $e) {
            report($e);

            return null;
        }

        return $settings['share_enabled'] ? $settings : null;
    }
}
