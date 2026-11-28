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
        Schema::create('unplanned_report_activities', function (Blueprint $table) {
            $table->id();

            $table->foreignId('unplanned_report_id')
                ->constrained('unplanned_reports')
                ->cascadeOnDelete();

            $table->foreignId('shift_id')
                ->constrained('shifts')
                ->restrictOnDelete();

            $table->foreignId('recorded_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->timestamp('activity_date');

            $table->text('cause')->nullable();
            $table->text('action_taken');
            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(
                ['unplanned_report_id', 'activity_date'],
                'unplanned_report_activities_date_index'
            );

            $table->index(
                ['shift_id', 'activity_date'],
                'unplanned_report_activities_shift_date_index'
            );

            $table->index(
                ['recorded_by', 'activity_date'],
                'unplanned_report_activities_recorder_date_index'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('unplanned_report_activities');
    }
};
