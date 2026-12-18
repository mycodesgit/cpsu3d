<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="description" content="Log in to the CPSU Campus 3D admin panel to edit the campus map.">

    <title>Log in — CPSU Campus 3D Admin</title>

    <link rel="stylesheet" href="{{ asset('uilibs/css/main.css') }}?v={{ @filemtime(public_path('uilibs/css/main.css')) }}">
    <link rel="stylesheet" href="{{ asset('uilibs/css/custom.css') }}?v={{ @filemtime(public_path('uilibs/css/custom.css')) }}">
    <link rel="stylesheet" href="{{ asset('uilibs/css/login-ui.css') }}?v={{ @filemtime(public_path('uilibs/css/login-ui.css')) }}">
    <link rel="shortcut icon" type="" href="{{ asset('uilibs/images/cpsulogov4.png') }}">
</head>

<body class="login-b">
    <a class="skip-link" href="#login-form">Skip to login form</a>

    <main class="loginb-wrap">
        <div class="loginb-card">
            <span class="loginb-logo" aria-hidden="true"><img src="{{ asset('uilibs/images/cpsulogov4.png') }}" alt="" width="64" height="64"></span>
            <h1>Log in</h1>
            <p class="loginb-sub">Continue to the Campus 3D admin panel.</p>

            @if (session('error_disabled'))
                <div class="loginb-alert" role="alert">
                    <i class="ti ti-alert-circle" aria-hidden="true"></i>
                    <span>{{ session('error_disabled') }}</span>
                </div>
            @endif

            @if (session('success'))
                <div class="loginb-alert loginb-alert-success" role="status">
                    <i class="ti ti-circle-check" aria-hidden="true"></i>
                    <span>{{ session('success') }}</span>
                </div>
            @endif

            @if (session('error'))
                <div class="loginb-alert" role="alert">
                    <i class="ti ti-alert-circle" aria-hidden="true"></i>
                    <span>{{ session('error') === 'Invalid Credentials' ? 'Invalid Credentials. Check your email and password, then try again.' : session('error') }}</span>
                </div>
            @endif

            <form id="login-form" class="loginb-form" action="{{ route('postLogin') }}" method="POST">
                @csrf
                <div class="field">
                    <label for="email">Email</label>
                    <div class="control">
                        <i class="ti ti-mail" aria-hidden="true"></i>
                        <input type="email" id="email" name="email" inputmode="email"
                            autocomplete="username email" placeholder="you@cpsu.edu.ph"
                            value="{{ old('email') }}" required autofocus aria-required="true"
                            @error('email') aria-invalid="true" aria-describedby="email-error" @enderror>
                    </div>
                    @error('email')
                        <small id="email-error" class="field-error" role="alert">{{ $message }}</small>
                    @enderror
                </div>

                <div class="field">
                    <label for="password">Password</label>
                    <div class="control">
                        <i class="ti ti-lock" aria-hidden="true"></i>
                        <input type="password" id="password" name="password" placeholder="••••••••"
                            autocomplete="current-password" required minlength="5" maxlength="255" aria-required="true"
                            @error('password') aria-invalid="true" aria-describedby="password-error" @enderror>
                        <button type="button" id="togglePasswordBtn" class="toggle-password"
                            aria-label="Show password" aria-pressed="false" aria-controls="password">
                            <i class="ti ti-eye" id="toggleIcon" aria-hidden="true"></i>
                        </button>
                    </div>
                    @error('password')
                        <small id="password-error" class="field-error" role="alert">{{ $message }}</small>
                    @enderror
                </div>

                <button type="submit" class="submit-btn" id="loginSubmit">
                    <span class="spin" aria-hidden="true"></span>
                    <span>Log in</span>
                    <i class="ti ti-arrow-right arrow" aria-hidden="true"></i>
                </button>
            </form>

            <p class="loginb-foot">Maintained by the Management Information System Office (MISO).</p>
        </div>
    </main>

    <script type="text/javascript" src="{{ asset('uilibs/js/main.js') }}"></script>
    <script src="{{ asset('uilibs/plugins/jquery/jquery.min.js') }}"></script>
    <script src="{{ asset('uilibs/js/login.js') }}?v={{ @filemtime(public_path('uilibs/js/login.js')) }}"></script>
    <script>
        // Some browsers restore this page from memory on Back, even with no-store.
        // Ask the server again, which sends a logged-in user to the dashboard.
        window.addEventListener('pageshow', function (event) {
            if (event.persisted) {
                window.location.reload();
            }
        });
    </script>
</body>

</html>
