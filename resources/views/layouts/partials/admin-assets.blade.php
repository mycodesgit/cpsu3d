{{--
    <head> assets of the admin panel. Only what the panel uses is loaded; DataTables, Select2, Chart.js and the
    others are in public/uilibs/plugins, so a page that needs one adds it with @push('styles') / @push('scripts').

    Everything here downloads once: wire:navigate only swaps <body> between pages and keeps <head> loaded.
--}}
@include('layouts.partials.livewire-head')

<link rel="stylesheet" href="{{ asset('uilibs/css/main.css') }}">
<link rel="stylesheet" href="{{ asset('uilibs/css/custom.css') }}?v={{ @filemtime(public_path('uilibs/css/custom.css')) }}" data-navigate-track>
<link rel="stylesheet" href="{{ asset('uilibs/plugins/fontawesome-free-V6/css/all.min.css') }}">
<link rel="stylesheet" href="{{ asset('uilibs/plugins/toastr/toastr.min.css') }}">
<link rel="stylesheet" href="{{ asset('uilibs/plugins/sweetalert2-theme-bootstrap-4/bootstrap-4.min.css') }}">

<script>
    (function () {
        // ---------- Theme: light by default; the choice is kept in localStorage ----------
        function savedTheme() {
            try { return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; }
        }

        function applyTheme(theme) {
            const dark = theme === 'dark';
            document.documentElement.setAttribute('data-bs-theme', theme);

            const toggle = document.getElementById('themeToggle');
            if (!toggle) return;
            toggle.checked = dark;
            document.getElementById('themeIcon').className = dark ? 'ti ti-sun' : 'ti ti-moon';
            document.getElementById('themeLabel').textContent = dark ? 'Light' : 'Dark';
        }

        applyTheme(savedTheme()); // before <body> is painted, so dark pages do not flash white
        document.addEventListener('DOMContentLoaded', () => applyTheme(savedTheme()));
        document.addEventListener('change', function (e) {
            if (e.target.id !== 'themeToggle') return;
            const theme = e.target.checked ? 'dark' : 'light';
            try { localStorage.setItem('theme', theme); } catch (err) { /* storage blocked: lasts for this page only */ }
            applyTheme(theme);
        });

        // ---------- wire:navigate ----------
        // Each visit swaps in the server's markup (light theme, open sidebar): put the user's choices back before it shows
        document.addEventListener('livewire:navigating', function (e) {
            const collapsed = document.getElementById('sidebar')?.classList.contains('collapsed') ?? false;

            e.detail.onSwap(function () {
                applyTheme(savedTheme());
                document.getElementById('sidebar')?.classList.toggle('collapsed', collapsed);
                document.getElementById('content')?.classList.toggle('full', collapsed);
                document.getElementById('topbar')?.classList.toggle('full', collapsed);
            });
        });

        // ---------- Sidebar buttons ----------
        // Delegated, because main.js looks for these buttons before <body> exists
        document.addEventListener('click', function (e) {
            const el = (id) => document.getElementById(id);

            if (e.target.closest('#toggleBtn')) {
                el('sidebar').classList.toggle('collapsed');
                el('content').classList.toggle('full');
                el('topbar').classList.toggle('full');
            } else if (e.target.closest('#mobileBtn')) {
                el('sidebar').classList.add('mobile-show');
                el('overlay').classList.add('show');
            } else if (e.target.closest('#overlay')) {
                el('sidebar').classList.remove('mobile-show');
                el('overlay').classList.remove('show');
            }
        });
    })();
</script>

<script src="{{ asset('uilibs/js/main.js') }}"></script>
<script src="{{ asset('uilibs/plugins/jquery/jquery.min.js') }}"></script>
<script src="{{ asset('uilibs/plugins/toastr/toastr.min.js') }}"></script>
<script src="{{ asset('uilibs/plugins/sweetalert2/sweetalert2.min.js') }}"></script>
