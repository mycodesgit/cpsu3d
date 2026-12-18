{{--
    View-only 3D campus for visitors and for <iframe>s on other sites (SharedCampusController; set up on the Settings
    page). Uses the scripts of the editor without its tools: see `viewer` in public/js/campus/editor.js.
--}}
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $settings['share_title'] }}</title>
    <link rel="icon" type="image/png" href="{{ asset('uilibs/images/cpsulogov4.png') }}">
    @include('pages.admin.campus.partials.styles')
    <style>
        html, body { height: 100%; margin: 0; }
        body { font: 14px/1.4 system-ui, "Segoe UI", Roboto, sans-serif; }
        .c3d { height: 100%; min-height: 0; }
        .c3d-view { width: 100%; height: 100%; }
        .c3d-title { position: absolute; z-index: 1; left: 10px; top: 10px; max-width: calc(100% - 20px); box-sizing: border-box; margin: 0; padding: 6px 12px; border-radius: 8px; background: rgba(20, 67, 42, .92); color: #fff; font-size: 15px; }
        .c3d-buttons { position: absolute; z-index: 1; right: 10px; bottom: 10px; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }
        .c3d-buttons button { min-width: 40px; height: 40px; padding: 0 12px; border: 1px solid #b9c7be; border-radius: 8px; background: #fff; color: #14432a; font: 600 14px/1 inherit; font-family: inherit; cursor: pointer; }
        .c3d-buttons button svg { display: block; margin: auto; }
        .c3d-buttons button:hover { background: #e7f2eb; }
        .c3d-buttons button.active { background: #1f7a4c; border-color: #1f7a4c; color: #fff; }
        .c3d-help { position: absolute; z-index: 1; left: 10px; bottom: 10px; max-width: calc(100% - 330px); color: #fff; text-shadow: 0 1px 3px #000, 0 0 2px #000; font-size: 12px; pointer-events: none; }
        @media (max-width: 640px) { .c3d-help { display: none; } }
    </style>
</head>
<body>
    <div id="campusViewer" class="c3d">
        <div class="c3d-view" data-c3d="view">
            <div class="c3d-loading" data-c3d="loading">Loading the 3D campus…</div>
            <h1 class="c3d-title">{{ $settings['share_title'] }}</h1>
            <div class="c3d-help" data-c3d="help">Drag to turn, right-drag to slide, {{ $settings['share_wheel'] ? 'scroll' : 'Ctrl + scroll' }} to zoom</div>
            <div class="c3d-buttons">
                @if ($settings['share_tour'])
                    <button type="button" data-c3d="tour" aria-pressed="false" title="Play or pause the tour of the campus">▶ Tour</button>
                @endif
                <button type="button" data-c3d="labels" class="active" aria-label="Show or hide names">Names</button>
                <button type="button" data-c3d="view3d">3D</button>
                <button type="button" data-c3d="viewTop">Top</button>
                <button type="button" data-c3d="hand" aria-label="Hand: drag to move the map" aria-pressed="false" title="Hand: drag to move the map">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M11 5.5v-2a1.5 1.5 0 0 1 3 0V12"/><path d="M14 5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M17 7.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-2h.21a6 6 0 0 1-5-2.69L7 19c-.31-.48-1.4-2.38-3.27-5.71a1.5 1.5 0 0 1 .54-2.02a1.87 1.87 0 0 1 2.28.28L8 13"/></svg>
                </button>
                <button type="button" data-c3d="zoomIn" aria-label="Zoom in">+</button>
                <button type="button" data-c3d="zoomOut" aria-label="Zoom out">−</button>
                <button type="button" data-c3d="full" aria-label="Full screen" title="Full screen">⛶</button>
            </div>
        </div>
    </div>

    @php
        $module = fn ($file) => asset("js/campus/{$file}") . '?v=' . @filemtime(public_path("js/campus/{$file}"));
        // A variable, because @json() cannot take an array with several items
        $viewer = [
            'top' => $settings['share_view'] === 'top',
            'names' => $settings['share_names'],
            'moving' => $settings['share_moving'],
            'wheel' => $settings['share_wheel'],
            'tour' => $settings['share_tour'],
        ];
    @endphp
    <script type="module">
        import * as catalog from @json($module('catalog.js'));
        import { mount } from @json($module('editor.js'));

        mount(document.getElementById('campusViewer'), {
            catalog,
            urls: { objects: @json(route('campus.shared.objects')) },
            viewer: @json($viewer),
        });
    </script>
</body>
</html>
