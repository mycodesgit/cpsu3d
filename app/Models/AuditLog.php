<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One sign-in, failed sign-in or sign-out of the admin panel. */
class AuditLog extends Model
{
    protected $table = 'audit_login_logs';

    protected $fillable = ['user_id', 'email', 'action', 'ip_address', 'user_agent', 'login_at', 'logout_at'];

    protected $casts = ['login_at' => 'datetime', 'logout_at' => 'datetime'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /** Records an event of the current request */
    public static function record(string $action, ?User $user = null, ?string $email = null): self
    {
        return self::create([
            'user_id' => $user?->id,
            'email' => $user?->email ?? $email,
            'action' => $action,
            'ip_address' => request()->ip(),
            'user_agent' => mb_substr((string) request()->userAgent(), 0, 500),
            'login_at' => $action === 'LOGOUT' ? null : now(),
            'logout_at' => $action === 'LOGOUT' ? now() : null,
        ]);
    }
}
