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
        Schema::create('unplanned_reports', function (Blueprint $table) {
            $table->id();

            $table->string('report_no', 30)->unique();
            $table->string('title', 255);
            $table->text('description')->nullable();

            // Unplanned report category
            $table->foreignId('unplanned_report_category_id')
                ->constrained('unplanned_report_categories')
                ->restrictOnDelete();

            // Unplanned report status
            $table->foreignId('unplanned_report_status_id')
                ->constrained('unplanned_report_statuses')
                ->restrictOnDelete();

            // Unplanned report priority
            $table->foreignId('unplanned_report_priority_id')
                ->nullable()
                ->constrained('unplanned_report_priorities')
                ->restrictOnDelete();

            // Existing master data
            $table->foreignId('department_id')
                ->nullable()
                ->constrained('departments')
                ->restrictOnDelete();

            $table->foreignId('work_center_id')
                ->nullable()
                ->constrained('work_centers')
                ->restrictOnDelete();

            $table->foreignId('equipment_id')
                ->nullable()
                ->constrained('equipments')
                ->restrictOnDelete();

            $table->foreignId('functional_location_id')
                ->nullable()
                ->constrained('functional_locations')
                ->restrictOnDelete();

            // Initial reporter
            $table->foreignId('reported_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->timestamp('reported_at')->useCurrent();
            $table->timestamp('completed_at')->nullable();

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index(
                ['unplanned_report_status_id', 'reported_at'],
                'unplanned_report_status_reported_index'
            );

            $table->index(
                ['department_id', 'reported_at'],
                'unplanned_report_department_reported_index'
            );

            $table->index(
                ['equipment_id', 'reported_at'],
                'unplanned_report_equipment_reported_index'
            );

            $table->index(
                ['functional_location_id', 'reported_at'],
                'unplanned_report_location_reported_index'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('unplanned_reports');
    }
};
