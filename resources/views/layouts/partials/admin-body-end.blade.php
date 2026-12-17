{{-- End of <body>: session messages as toasts, the staggered card animation and Livewire.
    Body scripts run again on every wire:navigate visit, so do not declare top-level const / let here. --}}
<script>
    toastr.options = {
        closeButton: true,
        progressBar: true,
        positionClass: 'toast-top-right'
    };

    @if (session('error'))
        toastr.error(@json(session('error')));
    @endif
    @if (session('success'))
        toastr.success(@json(session('success')));
    @endif

    document.querySelectorAll('.card-animate').forEach((card, index) => {
        setTimeout(() => card.classList.add('show'), index * 90);
    });
</script>

{{--
    wire:navigate only needs Livewire's JS, so without the Composer package a copy of that file is loaded.
    Once livewire/livewire is installed (needed for Livewire components), its own script is used instead.
--}}
@if (class_exists(\Livewire\Mechanisms\FrontendAssets\FrontendAssets::class))
    {!! \Livewire\Mechanisms\FrontendAssets\FrontendAssets::scripts() !!}
@else
    <script src="{{ asset('uilibs/plugins/livewire/livewire.min.js') }}" data-csrf="{{ csrf_token() }}"
        data-update-uri="{{ url('livewire/update') }}" data-navigate-once="true"></script>
@endif
