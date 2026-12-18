<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Login for the admin panel, as in misco-app: a role, an account status, and a log of every sign-in and sign-out. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('Administrator')->after('password');
            // 1 active, 2 disabled, 3 deleted: disabled and deleted accounts cannot sign in
            $table->unsignedTinyInteger('ustatus')->default(1)->after('role');
        });

        Schema::create('audit_login_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->string('email')->nullable();
            $table->string('action'); // LOGIN, FAILED_LOGIN, LOGOUT
            $table->ipAddress('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('login_at')->nullable();
            $table->timestamp('logout_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_login_logs');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'ustatus']);
        });
    }
};
