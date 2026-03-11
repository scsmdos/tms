<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('tracking_locations', function (Blueprint $table) {
            $table->integer('battery_level')->nullable()->after('speed');
            $table->decimal('accuracy', 10, 2)->nullable()->after('battery_level');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tracking_locations', function (Blueprint $table) {
            $table->dropColumn(['battery_level', 'accuracy']);
        });
    }
};
