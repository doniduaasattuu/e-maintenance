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
        Schema::create('unplanned_report_images', function (Blueprint $table) {
            $table->id();

            $table->foreignId('unplanned_report_id')
                ->constrained('unplanned_reports')
                ->cascadeOnDelete();

            $table->foreignId('unplanned_report_activity_id')
                ->nullable()
                ->constrained('unplanned_report_activities')
                ->nullOnDelete();

            $table->string('path', 255);
            $table->string('category', 25)->nullable();
            $table->string('original_name', 255)->nullable();

            $table->foreignId('uploaded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();

            $table->index(
                ['unplanned_report_id', 'category'],
                'unplanned_report_images_category_index'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('unplanned_report_images');
    }
};
