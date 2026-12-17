<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** For databases made before roads could be curved; new ones get the column when the table is created. */
    public function up(): void
    {
        if (Schema::hasColumn('campus_objects', 'curve')) {
            return;
        }

        Schema::table('campus_objects', function (Blueprint $table) {
            $table->double('curve')->nullable()->after('points');
        });
    }

    public function down(): void
    {
        // The column belongs to create_campus_objects_table
    }
};
