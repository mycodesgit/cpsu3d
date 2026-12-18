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
            <form method="POST" action="{{ route('admin.settings.share') }}" class="card p-4" data-ajax="share">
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

                <div class="mt-3"><button type="submit" class="btn btn-success" @disabled(! $ready)><i class="ti ti-device-floppy"></i> <span>Save sharing</span></button></div>
            </form>
        </div>

        <div class="col-lg-5">
            <div class="card p-4 mb-4">
                <h2 class="h5 fw-bold mb-1"><i class="ti ti-code"></i> Link and embed code</h2>
                {{-- Both parts are on the page: saving without a reload shows one or the other --}}
                <div data-share-on @if (! $settings['share_enabled']) hidden @endif>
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
                </div>
                <p class="text-muted small mb-0" data-share-off @if ($settings['share_enabled']) hidden @endif>Turn on "Share the 3D campus" and save. The link and the embed code then appear here.</p>
            </div>

            <form method="POST" action="{{ route('admin.settings.password') }}" class="card p-4" data-ajax="password">
                @csrf
                <h2 class="h5 fw-bold mb-1"><i class="ti ti-lock"></i> Restore password</h2>
                <p class="text-muted small">Asked before "Restore the original map" deletes your work. <span data-pass-state>{{ $hasPassword ? 'A password is set.' : 'Restoring is blocked until you set one.' }}</span></p>

                {{-- The current password is asked only once one is set (hidden and switched off until then) --}}
                @foreach ([
                    'current_password' => ['Current password', 'current-password'],
                    'password' => ['New password', 'new-password'],
                    'password_confirmation' => ['New password again', 'new-password'],
                ] as $name => [$label, $autocomplete])
                    @php $off = $name === 'current_password' && ! $hasPassword; @endphp
                    <div class="mb-3" @if ($name === 'current_password') data-current @endif @if ($off) hidden @endif>
                        <label class="form-label" for="{{ $name }}">{{ $label }}</label>
                        <input type="password" id="{{ $name }}" name="{{ $name }}" autocomplete="{{ $autocomplete }}" required @disabled($off) @class(['form-control', 'is-invalid' => $pass->has($name)]) @if ($name === 'password') minlength="6" @endif>
                        <div class="invalid-feedback">{{ $pass->first($name) }}</div>
                    </div>
                @endforeach

                <div><button type="submit" class="btn btn-success" @disabled(! $ready)><span>{{ $hasPassword ? 'Change password' : 'Set password' }}</span></button></div>
                <p class="form-text mb-0" data-forgot @unless ($hasPassword) hidden @endunless>Forgot it? Run <code>php artisan campus:forget-password</code>, then set a new one.</p>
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

            // Saving without reloading the page
            const after = {
                share: (form, saved) => {
                    form.querySelector('[name="share_sites"]').value = saved.share_sites; // as the server cleaned it up
                    document.querySelector('[data-share-on]').hidden = !saved.share_enabled;
                    document.querySelector('[data-share-off]').hidden = saved.share_enabled;
                    if (code) { code.dataset.title = saved.share_title; show(); }
                },
                password: form => {
                    form.reset();
                    const current = form.querySelector('[data-current]');
                    current.hidden = false; current.querySelector('input').disabled = false;
                    form.querySelector('[data-pass-state]').textContent = 'A password is set.';
                    form.querySelector('[data-forgot]').hidden = false;
                    form.querySelector('button[type="submit"] span').textContent = 'Change password';
                },
            };
            document.querySelectorAll('form[data-ajax]').forEach(form => form.addEventListener('submit', async e => {
                e.preventDefault();
                const button = form.querySelector('button[type="submit"]'), label = button.querySelector('span'), text = label.textContent;
                if (button.disabled) return;
                button.disabled = true; label.textContent = 'Saving…';
                form.querySelectorAll('.is-invalid').forEach(input => input.classList.remove('is-invalid'));
                try {
                    const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });
                    const data = await response.json().catch(() => ({}));
                    if (response.ok) {
                        label.textContent = text; // before after(), which may change it
                        after[form.dataset.ajax](form, data.saved ?? {});
                        toastr.success(data.message ?? 'Saved');
                    } else if (response.status === 422 && data.errors) {
                        for (const [name, [message]] of Object.entries(data.errors)) {
                            const input = form.querySelector(`[name="${name}"]`);
                            if (!input) continue;
                            input.classList.add('is-invalid');
                            const feedback = input.parentElement.querySelector('.invalid-feedback');
                            if (feedback) feedback.textContent = message;
                        }
                        toastr.error(Object.values(data.errors)[0][0]);
                        form.querySelector('.is-invalid')?.focus();
                    } else {
                        toastr.error(response.status === 419 ? 'The page has expired. Reload the page, then save again.' : (data.message ?? `Not saved (error ${response.status}).`));
                    }
                } catch (error) {
                    toastr.error('Not saved: the server could not be reached.');
                } finally {
                    button.disabled = false;
                    if (label.textContent === 'Saving…') label.textContent = text;
                }
            }));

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
