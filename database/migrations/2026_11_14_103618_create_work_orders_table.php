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
        Schema::create('work_orders', function (Blueprint $table) {
            $table->id();

            $table->string('work_order_no', 30)->unique();
            $table->string('title', 255);
            $table->text('description')->nullable();

            // Work order status
            $table->foreignId('work_order_status_id')
                ->constrained('work_order_statuses')
                ->restrictOnDelete();

            // Work order priority
            $table->foreignId('work_order_priority_id')
                ->nullable()
                ->constrained('work_order_priorities')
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
                ['work_order_status_id', 'reported_at'],
                'work_orders_status_reported_index'
            );

            $table->index(
                ['department_id', 'reported_at'],
                'work_orders_department_reported_index'
            );

            $table->index(
                ['equipment_id', 'reported_at'],
                'work_orders_equipment_reported_index'
            );

            $table->index(
                ['functional_location_id', 'reported_at'],
                'work_orders_location_reported_index'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('work_orders');
    }
};
