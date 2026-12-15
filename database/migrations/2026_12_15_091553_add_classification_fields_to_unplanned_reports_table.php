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
        Schema::table('unplanned_reports', function (Blueprint $table) {
            $table->foreignId('unplanned_report_section_id')
                ->nullable()
                ->constrained('unplanned_report_sections')
                ->restrictOnDelete();

            $table->foreignId('unplanned_report_failure_cause_id')
                ->nullable()
                ->constrained('unplanned_report_failure_causes')
                ->restrictOnDelete();

            $table->foreignId('unplanned_report_equipment_type_id')
                ->nullable()
                ->constrained('unplanned_report_equipment_types')
                ->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('unplanned_reports', function (Blueprint $table) {
            $table->dropConstrainedForeignId('unplanned_report_section_id');
            $table->dropConstrainedForeignId('unplanned_report_failure_cause_id');
            $table->dropConstrainedForeignId('unplanned_report_equipment_type_id');
        });
    }
};
