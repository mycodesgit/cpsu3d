{{--
    Admin panel layout, based on master_student of ciss-app (same topbar, sidebar, phone menu and footer).
    Pages fill 'title' and 'workspace'; extra page assets go in @push('styles') / @push('scripts').
    Links between admin pages use wire:navigate (Livewire), so pages change without a full reload.
    Menu items live in config/admin.php. There is no login yet: every /admin page is public.
--}}
<!DOCTYPE html>
<html lang="en" data-bs-theme="light">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>@yield('title', 'Dashboard') | Campus 3D Admin</title>

    <link rel="icon" type="image/png" href="{{ asset('uilibs/images/cpsulogov4.png') }}">
    <link rel="apple-touch-icon" href="{{ asset('uilibs/images/cpsulogov4.png') }}">

    @include('layouts.partials.admin-assets')
    @include('layouts.partials.admin-styles')
    @stack('styles')
</head>

<body>
    @include('layouts.partials.admin-topbar')

    <!-- SIDEBAR -->
    <aside id="sidebar" class="sidebar overflow-y-auto overflow-x-hidden">
        <div class="logo-area">
            <div class="d-inline-flex">
                <img src="{{ asset('uilibs/images/cpsulogov4.webp') }}" alt="CPSU logo" width="24">
                <span class="logo-text ms-2 fw-bold">Campus 3D Admin</span>
            </div>
        </div>
        <x-admin.menu-sidebar />
    </aside>

    <!-- MAIN CONTENT -->
    <main id="content" class="content py-10">
        <div class="container-fluid">
            @yield('workspace')
        </div>

        <footer class="content-footer d-none d-lg-block text-center py-2 text-secondary fixed-bottom bg-body border-top">
            <p class="mb-0">CPSU Campus 3D &copy; {{ date('Y') }} Central Philippines State University</p>
        </footer>

        <x-admin.menu-bottom />
    </main>

    @include('layouts.partials.admin-body-end')
    @stack('scripts')
</body>

</html>
