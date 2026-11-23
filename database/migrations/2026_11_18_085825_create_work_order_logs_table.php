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
        Schema::create('work_order_logs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('work_order_id')
                ->constrained('work_orders')
                ->cascadeOnDelete();

            $table->foreignId('shift_id')
                ->constrained('shifts')
                ->restrictOnDelete();

            $table->foreignId('recorded_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->date('activity_date');

            $table->text('cause')->nullable();
            $table->text('action_taken');
            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(
                ['work_order_id', 'activity_date'],
                'work_order_logs_order_date_index'
            );

            $table->index(
                ['shift_id', 'activity_date'],
                'work_order_logs_shift_date_index'
            );

            $table->index(
                ['recorded_by', 'activity_date'],
                'work_order_logs_recorder_date_index'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('work_order_logs');
    }
};
