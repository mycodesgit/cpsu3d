{{-- Phone menu of the admin panel (shown below 992px by custom.css); items come from config/admin.php --}}
<nav class="bottom-nav" aria-label="Phone menu">
    @foreach (collect(config('admin.menu'))->flatten(1) as $item)
        <a href="{{ route($item['route']) }}" wire:navigate>
            <div @class(['nav-item', 'active' => request()->routeIs($item['active'])])>
                <i class="{{ $item['icon'] }} icon"></i>
                <span>{{ $item['short'] }}</span>
            </div>
        </a>
    @endforeach
</nav>
