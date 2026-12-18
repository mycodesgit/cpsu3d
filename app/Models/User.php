<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Str;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'ustatus',
    ];

    /** Every new account gets a remember token (see the migration fill_remember_token_of_users) */
    protected static function booted(): void
    {
        static::creating(function (User $user) {
            $user->remember_token ??= Str::random(60);
        });
    }

    /** Disabled (2) and deleted (3) accounts cannot use the admin panel. */
    public function isBlocked(): bool
    {
        return in_array((int) $this->ustatus, [2, 3], true);
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'ustatus' => 'integer',
    ];
}
