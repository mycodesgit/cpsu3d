{{-- Admin topbar: sidebar toggle, dark / light switch and the admin menu --}}
<div id="overlay" class="overlay"></div>
<nav id="topbar" class="navbar bg-body border-bottom fixed-top topbar px-3">
    <button type="button" id="toggleBtn" class="d-none d-lg-inline-flex btn btn-light btn-icon btn-sm" aria-label="Collapse the menu">
        <i class="fas fa-bars"></i>
    </button>

    <div class="d-lg-none d-inline-flex align-items-center">
        <button type="button" id="mobileBtn" class="btn btn-light btn-icon btn-sm me-2" aria-label="Open the menu">
            <i class="ti ti-layout-sidebar-left-expand"></i>
        </button>
        <img src="{{ asset('uilibs/images/cpsulogov4.png') }}" alt="CPSU logo" width="24">
        <span class="ms-2 fw-bold d-none d-sm-inline">Campus 3D Admin</span>
    </div>

    <ul class="list-unstyled d-flex align-items-center mb-0 gap-1">
        <li>
            <label class="theme-switch" for="themeToggle">
                <input type="checkbox" id="themeToggle" aria-label="Dark theme">
                <span class="slider">
                    <span class="slider-content">
                        <i id="themeIcon" class="ti ti-moon"></i>
                        <span id="themeLabel">Dark</span>
                    </span>
                </span>
            </label>
        </li>
        {{-- The signed-in account, the menu and Sign Out --}}
        <li class="ms-3 dropdown">
            <a href="#" role="button" class="text-body text-decoration-none" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Account menu">
                <img src="{{ asset('uilibs/images/user.png') }}" alt="" class="avatar avatar-sm rounded-circle">
                <span class="d-none d-sm-inline">{{ auth()->user()?->name ?? 'Admin' }}</span>
            </a>
            <div class="dropdown-menu dropdown-menu-end p-0" style="min-width: 220px;">
                <div class="d-flex gap-3 align-items-center border-dashed border-bottom px-3 py-3">
                    <img src="{{ asset('uilibs/images/user.png') }}" alt="" class="avatar avatar-md rounded-circle">
                    <div>
                        <h5 class="mb-0 small">{{ auth()->user()?->name ?? 'Admin' }}</h5>
                        <p class="mb-0 small text-secondary">{{ auth()->user()?->email }}</p>
                    </div>
                </div>
                <div class="p-3 d-flex flex-column gap-1 lh-lg">
                    @foreach (collect(config('admin.menu'))->flatten(1) as $item)
                        <a href="{{ route($item['route']) }}" wire:navigate class="text-secondary">
                            <i class="{{ $item['icon'] }}"></i> <span>{{ $item['label'] }}</span>
                        </a>
                    @endforeach
                </div>
                <form method="POST" action="{{ route('logout') }}" class="border-top border-dashed p-3">
                    @csrf
                    <button type="submit" class="btn btn-link p-0 text-danger text-decoration-none">
                        <i class="ti ti-logout"></i> <span>Sign Out</span>
                    </button>
                </form>
            </div>
        </li>
    </ul>
</nav>
