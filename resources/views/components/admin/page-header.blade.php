{{--
    Title of an admin page (the Student Portal's header); buttons go in the slot, on the right.
    <x-admin.page-header title="..." description="..." :back="route(...)" back-label="Buildings">buttons</x-admin.page-header>
--}}
@props(['title', 'description' => null, 'back' => null, 'backLabel' => 'Back'])

<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-2 border-bottom">
    <div>
        @if ($back)
            <a href="{{ $back }}" wire:navigate class="small text-success text-decoration-none d-inline-block mb-1">
                <i class="ti ti-arrow-left"></i> {{ $backLabel }}
            </a>
        @endif
        <h1 class="h4 fw-bold mb-1" style="letter-spacing: -0.02em;">{{ $title }}</h1>
        @if ($description)
            <p class="text-muted small mb-0">{{ $description }}</p>
        @endif
    </div>
    @if ($slot->isNotEmpty())
        <div class="d-flex gap-2">{{ $slot }}</div>
    @endif
</div>
