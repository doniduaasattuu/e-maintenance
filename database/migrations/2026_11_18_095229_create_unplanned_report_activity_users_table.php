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
        Schema::create('unplanned_report_activity_users', function (Blueprint $table) {
            $table->id();

            $table->foreignId('unplanned_report_activity_id')
                ->constrained(
                    table: 'unplanned_report_activities',
                    indexName: 'urau_activity_fk'
                )
                ->cascadeOnDelete();

            $table->foreignId('user_id')
                ->constrained(
                    table: 'users',
                    indexName: 'urau_user_fk'
                )
                ->restrictOnDelete();

            $table->timestamps();

            $table->unique(
                ['unplanned_report_activity_id', 'user_id'],
                'unplanned_report_activity_users_unique'
            );

            $table->index('user_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('unplanned_report_activity_users');
    }
};
