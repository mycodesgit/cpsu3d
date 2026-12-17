{{--
    3D campus editor. The scripts are ES modules in public/js/campus: catalog.js has the presets (buildings, trees,
    vehicles...) and editor.js the tools. Objects are saved in campus_objects by Admin\CampusController.
    /admin/campus?add=person opens the People tab (building, road, tree, person, vehicle, facility).
--}}
@extends('layouts.master_admin')

@section('title', 'CPSU Campus 3D')

@push('styles')
    @include('pages.admin.campus.partials.styles')
@endpush

@section('workspace')
    <x-admin.page-header title="CPSU Campus 3D" description="Pick something from the list, then click the map to put it there." />

    <div id="campusEditor" class="c3d card">
        {{-- Toolbar --}}
        <div class="c3d-bar">
            <div class="btn-group btn-group-sm" role="group" aria-label="Tools">
                <button type="button" class="btn btn-outline-success" data-tool="select" title="Select (Space)"><i class="ti ti-pointer"></i> Select</button>
                <button type="button" class="btn btn-outline-success" data-tool="hand" title="Slide the map (H)"><i class="ti ti-hand-stop"></i> Hand</button>
                <button type="button" class="btn btn-outline-success" data-tool="orbit" title="Turn around the campus (O)"><i class="ti ti-3d-rotate"></i> Orbit</button>
                <button type="button" class="btn btn-outline-success" data-tool="zoom" title="Zoom (Z)"><i class="ti ti-zoom-in"></i> Zoom</button>
            </div>
            <div class="btn-group btn-group-sm" role="group" aria-label="Remove tools">
                <button type="button" class="btn btn-outline-success" data-tool="remove" title="Remove by clicking (E)"><i class="ti ti-trash"></i> Remove</button>
                <button type="button" class="btn btn-outline-success" data-tool="clear"><i class="ti ti-eraser"></i> Clear trees</button>
            </div>
            <label class="c3d-brush" data-c3d="brush" hidden>
                Brush <input type="range" class="form-range" data-c3d="brushSize" min="3" max="60" value="15">
            </label>
            <div class="btn-group btn-group-sm" role="group" aria-label="History">
                <button type="button" class="btn btn-outline-secondary" data-c3d="undo" title="Undo (Ctrl+Z)" aria-label="Undo" disabled><i class="ti ti-arrow-back-up"></i></button>
                <button type="button" class="btn btn-outline-secondary" data-c3d="redo" title="Redo (Ctrl+Y)" aria-label="Redo" disabled><i class="ti ti-arrow-forward-up"></i></button>
            </div>
            <div class="btn-group btn-group-sm" role="group" aria-label="View">
                <button type="button" class="btn btn-outline-secondary" data-c3d="viewTop" title="Look from above"><i class="ti ti-map"></i> Top</button>
                <button type="button" class="btn btn-outline-secondary" data-c3d="view3d" title="Whole campus in 3D"><i class="ti ti-cube"></i> 3D</button>
                <button type="button" class="btn btn-outline-secondary active" data-c3d="labels" title="Show or hide names" aria-label="Names"><i class="ti ti-tag"></i></button>
                <button type="button" class="btn btn-outline-secondary" data-c3d="play" aria-label="Pause or play movement"><i data-c3d="playIcon" class="ti ti-player-pause"></i></button>
                <button type="button" class="btn btn-outline-secondary" data-c3d="full" title="Use the whole window" aria-label="Use the whole window"><i data-c3d="fullIcon" class="ti ti-maximize"></i></button>
            </div>
            <div class="c3d-save">
                <small data-c3d="status" role="status"></small>
                <button type="button" class="btn btn-outline-secondary btn-sm" data-c3d="restore" title="Restore the original map" aria-label="Restore the original map"><i class="ti ti-restore"></i></button>
                <button type="button" class="btn btn-success btn-sm" data-c3d="save" title="Save (Ctrl+S)" disabled><i class="ti ti-device-floppy"></i> <span data-c3d="saveText">Save</span></button>
            </div>
        </div>

        <div class="c3d-warning" data-c3d="warning" hidden><i class="ti ti-alert-triangle"></i> <span data-c3d="warningText"></span></div>

        <div class="c3d-body">
            {{-- What can be added --}}
            <aside class="c3d-palette" aria-label="Add to the map">
                <label class="c3d-search">
                    <i class="ti ti-search" aria-hidden="true"></i>
                    <input type="search" class="form-control form-control-sm" data-c3d="search" placeholder="Search all objects" aria-label="Search all objects" autocomplete="off">
                </label>
                <div class="c3d-tabs" data-c3d="tabs"></div>
                <div class="c3d-options">
                    <label data-c3d="amountRow" hidden>How many per click
                        <select class="form-select form-select-sm" data-c3d="amount"><option>1</option><option>5</option><option>10</option><option>20</option></select>
                    </label>
                    <label data-c3d="shapeRow" hidden>Shape
                        <select class="form-select form-select-sm" data-c3d="shape"><option value="straight">Straight</option><option value="curved">Curved</option></select>
                    </label>
                    <label data-c3d="autoClearRow"><input type="checkbox" class="form-check-input" data-c3d="autoClear" checked> Remove trees in the way</label>
                </div>
                <div class="c3d-presets" data-c3d="presets"></div>
            </aside>

            {{-- Map --}}
            <div class="c3d-view" data-c3d="view">
                <div class="c3d-loading" data-c3d="loading">Loading the 3D campus…</div>

                <div class="c3d-hint">
                    <span data-c3d="hint"></span>
                    <button type="button" class="btn btn-success btn-sm" data-c3d="finishRoad" hidden>Finish road</button>
                    <button type="button" class="btn btn-light btn-sm" data-c3d="cancelTool" hidden>Stop</button>
                </div>
                <div class="c3d-select-box" data-c3d="selectBox" hidden></div>
                <small class="c3d-where" data-c3d="where"></small>

                {{-- Selected object --}}
                <section class="c3d-inspector" data-c3d="inspector" aria-label="Selected object" hidden>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h2 class="h6 fw-bold mb-0" data-c3d="inspectorTitle"></h2>
                        <button type="button" class="btn-close" data-c3d="close" aria-label="Close"></button>
                    </div>
                    <div data-c3d="fields"></div>
                    <p class="small text-muted my-2" data-c3d="inspectorHint"></p>
                    <div class="d-flex flex-wrap gap-2">
                        <button type="button" class="btn btn-outline-secondary btn-sm" data-c3d="rotate" title="Turn 15° (R)"><i class="ti ti-rotate-clockwise"></i> Turn</button>
                        <button type="button" class="btn btn-outline-secondary btn-sm" data-c3d="duplicate" title="Ctrl+D"><i class="ti ti-copy"></i> Copy</button>
                        <button type="button" class="btn btn-outline-danger btn-sm" data-c3d="remove" title="Delete"><i class="ti ti-trash"></i> Remove</button>
                    </div>
                </section>
            </div>
        </div>
    </div>
@endsection

@push('scripts')
    @php($module = fn ($file) => asset("js/campus/{$file}") . '?v=' . @filemtime(public_path("js/campus/{$file}")))
    {{-- Inline, so it starts the editor again on every wire:navigate visit (the files themselves load once) --}}
    <script type="module">
        const [catalog, { mount }] = await Promise.all([import(@json($module('catalog.js'))), import(@json($module('editor.js')))]);
        const root = document.getElementById('campusEditor');

        if (root) mount(root, {
            catalog,
            csrf: @json(csrf_token()),
            tab: @json((string) request()->string('add', 'building')),
            urls: {
                objects: @json(route('admin.campus.objects')),
                save: @json(route('admin.campus.save')),
                restore: @json(route('admin.campus.restore')),
            },
        });
    </script>
@endpush
