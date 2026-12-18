<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Services\CampusMap;
use Illuminate\Http\Request;

/** Sign-in to the admin panel, the same as in misco-app. */
class LoginController extends Controller
{
    public function getLogin(CampusMap $map)
    {
        // The floating campus beside the form. The page still works if it cannot be read.
        try {
            $island = $map->island();
        } catch (\Throwable $e) {
            report($e);
            $island = null;
        }

        return view('auth.login', ['island' => $island]);
    }

    public function postLogin(Request $request)
    {
        $request->validate([
            'email' => 'required',
            'password' => 'required|min:5|max:255',
        ]);

        // No "Remember me": the login lasts only as long as the session
        if (auth()->attempt(['email' => $request->email, 'password' => $request->password])) {
            $user = auth()->user();

            // Block disabled (2) and deleted (3) accounts. Log them out immediately.
            if ($user->isBlocked()) {
                auth()->logout();
                AuditLog::record('FAILED_LOGIN', email: $request->email);

                return redirect()->back()->withInput($request->only('email'))->with('error_disabled', 'Your account is disabled. Please contact the administrator.');
            }

            // A new session id, so that an id known before the sign-in cannot be used
            $request->session()->regenerate();
            $auditLog = AuditLog::record('LOGIN', $user);
            session(['login_time' => now(), 'audit_log_id' => $auditLog->id]);

            return redirect()->intended(route('admin.dashboard'))->with('success', 'Login Successfully');
        }

        AuditLog::record('FAILED_LOGIN', email: $request->email);

        return redirect()->back()->withInput($request->only('email'))->with('error', 'Invalid Credentials');
    }
}
