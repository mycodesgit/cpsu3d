{{-- Sidebar of the admin panel (master_admin); items come from config/admin.php --}}
<ul class="nav flex-column">
    @foreach (config('admin.menu') as $group => $items)
        <li class="px-4 py-2"><small class="nav-text text-muted">{{ $group }}</small></li>

        @foreach ($items as $item)
            <li>
                <a href="{{ route($item['route']) }}" wire:navigate title="{{ $item['label'] }}" @class(['nav-link', 'active' => request()->routeIs($item['active'])])>
                    <i class="{{ $item['icon'] }}"></i><span class="nav-text">{{ $item['label'] }}</span>
                </a>
            </li>
        @endforeach
    @endforeach
</ul>
