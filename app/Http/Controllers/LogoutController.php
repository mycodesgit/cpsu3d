<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class LogoutController extends Controller
{
    public function logout(Request $request)
    {
        // The sign-out time goes on the log entry of the sign-in
        $auditLogId = session('audit_log_id');
        if ($auditLogId) {
            AuditLog::where('id', $auditLogId)->update(['logout_at' => now()]);
        } elseif (auth()->check()) {
            AuditLog::record('LOGOUT', auth()->user());
        }

        auth()->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('getLogin')->with('success', 'You have logged out successfully.');
    }
}
