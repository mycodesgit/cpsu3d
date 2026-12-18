{{-- Settings of the 3D campus (Admin\SettingsController): sharing / embedding, and the password of "Restore the original map" --}}
@extends('layouts.master_admin')

@section('title', 'Settings')

@section('workspace')
    @php
        $share = $errors->getBag('share');
        $pass = $errors->getBag('password');
        $url = route('campus.shared');
        // After an error the form comes back with what was typed; an unticked box is then simply missing
        $on = fn (string $key) => $share->any() ? (bool) old($key) : $settings[$key];
    @endphp

    <x-admin.page-header title="Settings" description="Sharing the 3D campus and protecting the map." />

    @unless ($ready)
        <div class="alert alert-warning"><i class="ti ti-alert-triangle"></i> Settings cannot be saved yet. Run <code>php artisan migrate</code> in the project folder, then reload this page.</div>
    @endunless

    <div class="row g-4 mb-6">
        <div class="col-lg-7">
            <form method="POST" action="{{ route('admin.settings.share') }}" class="card p-4">
                @csrf
                <h2 class="h5 fw-bold mb-1"><i class="ti ti-share"></i> Share and embed</h2>
                <p class="text-muted small">Visitors can look around your saved map. They cannot change anything.</p>

                <div class="form-check form-switch mb-3">
                    <input class="form-check-input" type="checkbox" role="switch" id="share_enabled" name="share_enabled" value="1" @checked($on('share_enabled'))>
                    <label class="form-check-label fw-semibold" for="share_enabled">Share the 3D campus</label>
                </div>

                <div class="mb-3">
                    <label class="form-label" for="share_title">Title on the map</label>
                    <input type="text" id="share_title" name="share_title" maxlength="120" required @class(['form-control', 'is-invalid' => $share->has('share_title')]) value="{{ old('share_title', $settings['share_title']) }}">
                    <div class="invalid-feedback">{{ $share->first('share_title') }}</div>
                </div>

                <div class="mb-3">
                    <label class="form-label" for="share_sites">Websites that may embed it</label>
                    <textarea id="share_sites" name="share_sites" rows="3" placeholder="www.cpsu.edu.ph" @class(['form-control', 'is-invalid' => $share->has('share_sites')])>{{ old('share_sites', implode("\n", $settings['share_sites'])) }}</textarea>
                    <div class="invalid-feedback">{{ $share->first('share_sites') }}</div>
                    <div class="form-text">One per line. Leave empty to allow every website. <code>cpsu.edu.ph</code> and <code>www.cpsu.edu.ph</code> count as two; <code>*.cpsu.edu.ph</code> allows every address that ends in it.</div>
                </div>

                <div class="mb-3">
                    <label class="form-label" for="share_view">First view</label>
                    <select id="share_view" name="share_view" class="form-select">
                        <option value="3d" @selected(old('share_view', $settings['share_view']) === '3d')>3D, the whole campus</option>
                        <option value="top" @selected(old('share_view', $settings['share_view']) === 'top')>From above, like a map</option>
                    </select>
                </div>

                @foreach ([
                    'share_names' => 'Show the names of buildings',
                    'share_moving' => 'People and vehicles move',
                    'share_wheel' => 'Zoom with the mouse wheel (off: visitors hold Ctrl, so the page around the map can scroll)',
                    'share_tour' => 'Cinematic tour: a walk-through from the Main Gate past Administration, MPLC, the Gymnasium, the New Education Building, Ballo Hall, the Plaza, the Covered Court, Criminology, Agriculture and New Engineering, in a loop (visitors can stop it, and it starts again after 20 seconds)',
                ] as $key => $label)
                    <div class="form-check mb-2">
                        <input class="form-check-input" type="checkbox" id="{{ $key }}" name="{{ $key }}" value="1" @checked($on($key))>
                        <label class="form-check-label" for="{{ $key }}">{{ $label }}</label>
                    </div>
                @endforeach

                <div class="mt-3"><button type="submit" class="btn btn-success" @disabled(! $ready)><i class="ti ti-device-floppy"></i> Save sharing</button></div>
            </form>
        </div>

        <div class="col-lg-5">
            <div class="card p-4 mb-4">
                <h2 class="h5 fw-bold mb-1"><i class="ti ti-code"></i> Link and embed code</h2>
                @if ($settings['share_enabled'])
                    @unless ($isPublic)
                        <div class="alert alert-warning small my-2">This address works only on this computer or network. To use it on other websites, put the project on a web host, then copy the code from there.</div>
                    @endunless
                    <label class="form-label mt-2" for="shareLink">Link</label>
                    <div class="input-group mb-3">
                        <input type="text" id="shareLink" class="form-control" readonly value="{{ $url }}">
                        <button type="button" class="btn btn-outline-secondary" data-copy="shareLink">Copy</button>
                        <a class="btn btn-outline-success" href="{{ $url }}" target="_blank" rel="noopener">Open</a>
                    </div>
                    <label class="form-label" for="embedHeight">Height on the page</label>
                    <select id="embedHeight" class="form-select mb-3"><option value="400">Small (400 px)</option><option value="600" selected>Medium (600 px)</option><option value="800">Large (800 px)</option></select>
                    <label class="form-label" for="embedCode">Embed code</label>
                    <textarea id="embedCode" class="form-control font-monospace small" rows="5" readonly data-url="{{ $url }}" data-title="{{ $settings['share_title'] }}"></textarea>
                    <div class="mt-2"><button type="button" class="btn btn-outline-secondary btn-sm" data-copy="embedCode">Copy the code</button></div>
                    <p class="form-text mb-0">Paste it into the HTML of the other website. The map there always shows what you saved last.</p>
                @else
                    <p class="text-muted small mb-0">Turn on "Share the 3D campus" and save. The link and the embed code then appear here.</p>
                @endif
            </div>

            <form method="POST" action="{{ route('admin.settings.password') }}" class="card p-4">
                @csrf
                <h2 class="h5 fw-bold mb-1"><i class="ti ti-lock"></i> Restore password</h2>
                <p class="text-muted small">Asked before "Restore the original map" deletes your work. {{ $hasPassword ? 'A password is set.' : 'Restoring is blocked until you set one.' }}</p>

                @foreach (array_filter([
                    'current_password' => $hasPassword ? ['Current password', 'current-password'] : null,
                    'password' => ['New password', 'new-password'],
                    'password_confirmation' => ['New password again', 'new-password'],
                ]) as $name => [$label, $autocomplete])
                    <div class="mb-3">
                        <label class="form-label" for="{{ $name }}">{{ $label }}</label>
                        <input type="password" id="{{ $name }}" name="{{ $name }}" autocomplete="{{ $autocomplete }}" required @class(['form-control', 'is-invalid' => $pass->has($name)]) @if ($name === 'password') minlength="6" @endif>
                        <div class="invalid-feedback">{{ $pass->first($name) }}</div>
                    </div>
                @endforeach

                <div><button type="submit" class="btn btn-success" @disabled(! $ready)>{{ $hasPassword ? 'Change password' : 'Set password' }}</button></div>
                @if ($hasPassword)
                    <p class="form-text mb-0">Forgot it? Run <code>php artisan campus:forget-password</code>, then set a new one.</p>
                @endif
            </form>
        </div>
    </div>
@endsection

@push('scripts')
    <script>
        (() => {
            const code = document.getElementById('embedCode'), height = document.getElementById('embedHeight');
            const safe = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
            const show = () => { code.value = `<iframe src="${safe(code.dataset.url)}" title="${safe(code.dataset.title)}" style="width:100%;height:${height.value}px;border:0" loading="lazy" allow="fullscreen"></iframe>`; };
            if (code) { height.addEventListener('change', show); show(); }

            document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
                const field = document.getElementById(button.dataset.copy);
                field.select();
                // The clipboard API needs https or localhost
                try { await navigator.clipboard.writeText(field.value); } catch (e) { document.execCommand('copy'); }
                toastr.success('Copied');
            }));
        })();
    </script>
@endpush
