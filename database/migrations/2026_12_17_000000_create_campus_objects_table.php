<?php

use App\Services\CampusMap;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Everything on the 3D campus map: buildings, roads, trees, people, facilities and vehicles.
     * Positions and sizes are in metres; x grows to the east and z to the south.
     */
    public function up(): void
    {
        Schema::create('campus_objects', function (Blueprint $table) {
            $table->string('id', 36)->primary(); // made by the editor, so saving the same object twice is harmless
            $table->string('type', 20)->index();
            $table->string('preset', 40);
            $table->string('name', 120)->nullable();
            $table->double('x');
            $table->double('z');
            $table->double('rotation')->default(0);
            $table->double('width')->nullable();
            $table->double('depth')->nullable();
            $table->double('height')->nullable();
            $table->string('color', 7)->nullable();
            $table->string('roof_color', 7)->nullable();
            $table->json('points')->nullable();     // roads: [[x, z], ...] from start to end
            $table->double('curve')->nullable();    // roads: how round the bends are, 1 to 100; empty = straight
            $table->string('move', 10)->nullable(); // people and vehicles: still, wander, road
            $table->double('roam')->nullable();     // people: how far they wander from their spot
            $table->timestamps();
        });

        // Start with the campus traced from the map
        app(CampusMap::class)->restoreDefaults();
    }

    public function down(): void
    {
        Schema::dropIfExists('campus_objects');
    }
};
