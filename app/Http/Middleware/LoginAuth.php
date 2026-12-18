<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/** Only signed-in, active accounts with a role get into the admin panel (as in misco-app). */
class LoginAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $guard = Auth::guard('web');

        if (! $guard->check()) {
            return $this->signIn($request, 'error', 'You have to Sign In first to access this page');
        }

        $user = $guard->user();

        // There is no "Remember me": a login restored from an old remember cookie (no live session) is signed out
        if ($guard->viaRemember()) {
            $this->signOut($request);

            return $this->signIn($request, 'error', 'Your session has expired. Please sign in again.');
        }

        // Accounts without a role, or disabled / deleted while still signed in, are signed out right away
        if (! $user->role || $user->isBlocked()) {
            $this->signOut($request);

            return $this->signIn($request, 'error_disabled', 'Your account is disabled. Please contact the administrator.');
        }

        // No copies in the browser: after signing out, Back does not show admin pages
        $response = $next($request);
        $response->headers->set('Cache-Control', 'no-cache, no-store, max-age=0, must-revalidate');
        $response->headers->set('Pragma', 'no-cache');
        $response->headers->set('Expires', 'Sat, 01 Jan 1990 00:00:00 GMT');

        return $response;
    }

    private function signOut(Request $request): void
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
    }

    /** The map editor asks for JSON: it gets a message instead of the login page */
    private function signIn(Request $request, string $key, string $message): Response
    {
        if ($request->expectsJson()) {
            return response()->json(['success' => false, 'message' => rtrim($message, '.') . '. Reload the page to sign in.'], 401);
        }

        return redirect()->guest(route('getLogin'))->with($key, $message);
    }
}
