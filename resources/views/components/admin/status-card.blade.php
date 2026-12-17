{{--
    Small status tile: <x-admin.status-card label="3D Campus:" value="Ready" icon="ti ti-map-2" :on="true" />
    :on="true" is green, :on="false" is red, left out is neutral.
--}}
@props(['label', 'value', 'icon', 'on' => null])

<div class="card card-animate border-1 rounded-3 p-3 bg-body-tertiary h-100">
    <div class="d-flex justify-content-between gap-2">
        <div>
            <small>{{ $label }}</small>
            <h6 @class(['mt-2 mb-0', 'text-success' => $on === true, 'text-danger' => $on === false])>{{ $value }}</h6>
        </div>
        <i class="{{ $icon }} text-success fs-3"></i>
    </div>
</div>
