{{--
    Livewire builds its update URL as "/livewire/update" (relative to the server root), which misses the app's
    subfolder (/cpsuscampus3d-app/public). Livewire's JS reads the first [data-update-uri] on the page, so this wins.
--}}
<meta name="livewire-update-uri" data-update-uri="{{ url('livewire/update') }}">

@if (class_exists(\Livewire\Mechanisms\FrontendAssets\FrontendAssets::class))
    {!! \Livewire\Mechanisms\FrontendAssets\FrontendAssets::styles() !!}
@endif

{{-- wire:navigate progress bar: keep it above the fixed topbar and sidebar --}}
<style>
    #nprogress,
    #nprogress .bar,
    #nprogress .spinner {
        z-index: 2147483647 !important;
    }
</style>
