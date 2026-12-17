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
        Schema::create('unplanned_report_breakdowns', function (Blueprint $table) {
            $table->id();

            $table->foreignId('unplanned_report_id')
                ->unique()
                ->constrained('unplanned_reports')
                ->restrictOnDelete();

            $table->timestamp('breakdown_started_at');
            $table->timestamp('work_started_at')->nullable();
            $table->timestamp('work_completed_at')->nullable();
            $table->timestamp('machine_started_at')->nullable();
            $table->timestamp('returned_to_service_at')->nullable();

            $table->text('remarks')->nullable();

            $table->timestamps();

            $table->index('breakdown_started_at');
            $table->index('returned_to_service_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('unplanned_report_breakdowns');
    }
};
