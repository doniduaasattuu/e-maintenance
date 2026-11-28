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
        Schema::create('unplanned_report_status_histories', function (Blueprint $table) {
            $table->id();

            $table->foreignId('unplanned_report_id')
                ->constrained('unplanned_reports')
                ->cascadeOnDelete();

            $table->foreignId('from_status_id')
                ->nullable()
                ->constrained('unplanned_report_statuses')
                ->restrictOnDelete();

            $table->foreignId('to_status_id')
                ->constrained('unplanned_report_statuses')
                ->restrictOnDelete();

            $table->foreignId('changed_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->text('note')->nullable();

            // History records are immutable
            $table->timestamp('created_at')->useCurrent();

            $table->index(
                ['unplanned_report_id', 'created_at'],
                'unplanned_report_status_history_order_date_index'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('unplanned_report_status_histories');
    }
};
