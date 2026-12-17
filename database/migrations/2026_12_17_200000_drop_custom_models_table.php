<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Removes the table of the photo models, a feature that was taken out again. */
    public function up(): void
    {
        Schema::dropIfExists('custom_models');
    }

    public function down(): void
    {
        //
    }
};
