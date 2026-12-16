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
        Schema::create('machines', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('name', 100)->unique();
            $table->timestamps();
        });

        Schema::table('unplanned_reports', function (Blueprint $table) {
            $table->foreignId('machine_id')
                ->nullable()
                ->constrained('machines')
                ->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('unplanned_reports', function (Blueprint $table) {
            $table->dropConstrainedForeignId('machine_id');
        });

        Schema::dropIfExists('machines');
    }
};
