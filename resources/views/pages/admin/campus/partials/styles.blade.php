<style>
    .c3d { height: calc(100vh - 225px); min-height: 560px; overflow: hidden; }
    .c3d [hidden] { display: none !important; }
    .c3d.c3d-full { position: fixed; inset: 0; z-index: 1050; height: 100vh; height: 100dvh; border-radius: 0; }

    .c3d-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 10px; border-bottom: 1px solid var(--bs-border-color); }
    .c3d-bar .btn-outline-success.active { background: #1f7a4c; border-color: #1f7a4c; color: #fff; }
    .c3d-save { margin-left: auto; display: flex; align-items: center; gap: 8px; }
    .c3d-brush { display: flex; align-items: center; gap: 8px; font-size: 13px; }
    .c3d-brush input { width: 90px; }
    .c3d-warning { padding: 8px 12px; font-size: 13px; background: #fff3cd; color: #664d03; }

    .c3d-body { flex: 1; min-height: 0; display: grid; grid-template-columns: 250px minmax(0, 1fr); }
    .c3d-palette { display: flex; flex-direction: column; min-height: 0; border-right: 1px solid var(--bs-border-color); }
    .c3d-search { position: relative; display: block; padding: 8px 8px 0; }
    .c3d-search i { position: absolute; left: 18px; top: calc(50% + 4px); transform: translateY(-50%); opacity: .7; pointer-events: none; }
    .c3d-search input { padding-left: 32px; }
    .c3d-found { grid-column: 1 / -1; margin: 6px 2px 0; font-size: 13px; font-weight: 600; }
    .c3d-place { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; padding: 7px 8px; border: 1px solid var(--bs-border-color); border-radius: 8px; background: var(--bs-tertiary-bg); color: inherit; font-size: 13px; text-align: left; overflow-wrap: anywhere; }
    .c3d-place:hover { border-color: #65ac86; }
    .c3d-none { grid-column: 1 / -1; margin: 8px 4px; font-size: 13px; }
    .c3d-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; padding: 8px; }
    .c3d-tab { display: flex; flex-direction: column; align-items: center; padding: 6px 2px; border: 1px solid transparent; border-radius: 8px; background: none; color: inherit; font-size: 12px; line-height: 1.3; }
    .c3d-tab i { font-size: 20px; }
    .c3d-tab small { font-size: 11px; opacity: .7; }
    .c3d-tab:hover { background: var(--bs-tertiary-bg); }
    .c3d-tab.active { background: #65ac86; color: #000; }
    .c3d-options { padding: 0 10px 8px; font-size: 13px; }
    .c3d-options label { display: flex; align-items: center; gap: 8px; }
    .c3d-options label + label { margin-top: 6px; }
    .c3d-options select { width: auto; min-width: 70px; margin-left: auto; }
    .c3d-options .form-check-input { margin: 0; }
    .c3d-presets { flex: 1; overflow-y: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 0 8px 8px; align-content: start; }
    .c3d-preset { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 4px; border: 1px solid var(--bs-border-color); border-radius: 8px; background: var(--bs-tertiary-bg); color: inherit; font-size: 12px; line-height: 1.2; }
    .c3d-preset img { width: 92px; height: 69px; }
    .c3d-preset:hover { border-color: #65ac86; }
    .c3d-preset.active { border-color: #1f7a4c; box-shadow: 0 0 0 2px #1f7a4c; }
    .c3d button:focus-visible { outline: 3px solid #f2b705; outline-offset: 1px; }

    .c3d-usual { justify-self: start; font-size: 12px; text-decoration: underline; }

    .c3d-view { position: relative; overflow: hidden; min-width: 0; background: #cfe3ee; }
    .c3d-view canvas { display: block; touch-action: none; }
    .c3d-view.c3d-aim canvas { cursor: crosshair; }
    .c3d-view[data-mode="hand"] canvas { cursor: grab; }
    .c3d-view[data-mode="hand"] canvas:active { cursor: grabbing; }
    .c3d-view[data-mode="orbit"] canvas { cursor: move; }
    .c3d-view[data-mode="zoom"] canvas { cursor: zoom-in; }
    .c3d-select-box { position: absolute; z-index: 1; border: 1px solid #1f7a4c; background: rgba(31, 122, 76, .18); pointer-events: none; }
    .c3d-kinds { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .c3d-labels { position: absolute !important; inset: 0; z-index: 0; pointer-events: none; } /* z-index keeps the names under the panels */
    .c3d-no-labels .c3d-labels { display: none; }
    .c3d-label { padding: 2px 7px; border-radius: 5px; background: rgba(20, 67, 42, .88); color: #fff; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .c3d-label-facility { background: rgba(110, 78, 0, .9); }
    .c3d-label-road { background: rgba(60, 64, 67, .88); }
    .c3d-label-person, .c3d-label-vehicle { background: rgba(26, 71, 120, .88); }
    .c3d-loading { position: absolute; inset: 0; z-index: 3; display: grid; place-items: center; padding: 20px; text-align: center; font-weight: 600; color: #14432a; background: #cfe3ee; }

    .c3d-hint { position: absolute; z-index: 1; left: 50%; top: 10px; transform: translateX(-50%); width: max-content; max-width: calc(100% - 20px); display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 8px; background: rgba(20, 32, 26, .86); color: #fff; font-size: 13px; }
    .c3d-hint .btn { flex: none; }
    .c3d-where { position: absolute; left: 10px; bottom: 8px; color: #fff; text-shadow: 0 1px 3px #000; pointer-events: none; }

    .c3d-inspector { position: absolute; z-index: 2; right: 10px; top: 56px; width: 280px; max-width: calc(100% - 20px); max-height: calc(100% - 66px); overflow-y: auto; padding: 12px; border: 1px solid var(--bs-border-color); border-radius: 10px; background: var(--bs-body-bg); box-shadow: 0 6px 24px rgba(0, 0, 0, .2); }
    .c3d-field { display: grid; grid-template-columns: 78px minmax(0, 1fr) auto; align-items: center; gap: 8px; min-height: 34px; font-size: 13px; }
    .c3d-field output { width: 50px; text-align: right; font-variant-numeric: tabular-nums; }
    .c3d .form-range::-webkit-slider-thumb { background-color: #1f7a4c; }
    .c3d .form-range::-moz-range-thumb { background-color: #1f7a4c; }
    .c3d .form-check-input:checked { background-color: #1f7a4c; border-color: #1f7a4c; }
    [data-bs-theme="dark"] .c3d .btn-outline-secondary { color: #dee2e6; border-color: #6c757d; }

    @media (max-width: 991.98px) {
        .c3d { height: calc(100vh - 210px); min-height: 620px; }
        .c3d.c3d-full { min-height: 0; }
        .c3d-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
        .c3d-palette { order: 2; border-right: 0; border-top: 1px solid var(--bs-border-color); }
        .c3d-tabs { display: flex; overflow-x: auto; padding: 6px; }
        .c3d-tab { flex: 1 0 62px; }
        .c3d-presets { display: flex; overflow-x: auto; }
        .c3d-found { flex: none; align-self: center; margin: 0 2px; }
        .c3d-place { flex: 0 0 auto; max-width: 180px; }
        .c3d-preset { flex: 0 0 96px; }
        .c3d-preset img { width: 72px; height: 54px; }
        .c3d-inspector { top: auto; bottom: 8px; right: 8px; max-height: 60%; }
    }
</style>
