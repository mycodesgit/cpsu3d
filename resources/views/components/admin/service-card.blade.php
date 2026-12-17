{{--
    Link card: <x-admin.service-card title="..." text="..." icon="ti ti-map-2" :url="route(...)" link="Open">meta</x-admin.service-card>
    :new-tab="true" for pages outside the admin panel (they cannot use wire:navigate).
--}}
@props(['title', 'text', 'icon', 'url', 'link', 'newTab' => false])

<div class="col-md-6 col-12">
    <a href="{{ $url }}" @if ($newTab) target="_blank" rel="noopener" @else wire:navigate @endif class="card-link-reset">
        <div class="card card-animate card-hover h-100">
            <div class="card-body p-4 d-flex flex-column">
                <div class="d-flex justify-content-between gap-2 border-bottom pb-4 mb-3">
                    <div>
                        <h3 class="fw-bold h5">{{ $title }}</h3>
                        <span class="small">{{ $text }}</span>
                    </div>
                    <div><i class="{{ $icon }} fs-1 text-success"></i></div>
                </div>
                <div class="d-flex justify-content-between align-items-center small mt-auto">
                    <div class="text-muted">{{ $slot }}</div>
                    <div class="text-decoration-underline text-success text-nowrap">{{ $link }}</div>
                </div>
            </div>
        </div>
    </a>
</div>
