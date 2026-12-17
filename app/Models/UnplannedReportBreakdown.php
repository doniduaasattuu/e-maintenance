<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UnplannedReportBreakdown extends Model
{
    protected $fillable = [
        'unplanned_report_id',
        'breakdown_started_at',
        'work_started_at',
        'work_completed_at',
        'machine_started_at',
        'returned_to_service_at',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'breakdown_started_at' => 'datetime',
            'work_started_at' => 'datetime',
            'work_completed_at' => 'datetime',
            'machine_started_at' => 'datetime',
            'returned_to_service_at' => 'datetime',
        ];
    }

    public function unplannedReport(): BelongsTo
    {
        return $this->belongsTo(UnplannedReport::class);
    }

    /**
     * Total downtime:
     * Breakdown started -> Returned to service
     */
    protected function breakdownTimeMinutes(): Attribute
    {
        return Attribute::get(
            fn() => $this->returned_to_service_at
                ? $this->breakdown_started_at->diffInMinutes(
                    $this->returned_to_service_at
                )
                : null
        );
    }

    /**
     * Waiting time:
     * Breakdown started -> Work started
     */
    protected function waitingTimeMinutes(): Attribute
    {
        return Attribute::get(
            fn() => $this->work_started_at
                ? $this->breakdown_started_at->diffInMinutes(
                    $this->work_started_at
                )
                : null
        );
    }

    /**
     * Repair duration:
     * Work started -> Work completed
     */
    protected function repairDurationMinutes(): Attribute
    {
        return Attribute::get(
            fn() => $this->work_started_at && $this->work_completed_at
                ? $this->work_started_at->diffInMinutes(
                    $this->work_completed_at
                )
                : null
        );
    }

    /**
     * Startup waiting time:
     * Work completed -> Machine started
     */
    protected function startupWaitingTimeMinutes(): Attribute
    {
        return Attribute::get(
            fn() => $this->work_completed_at && $this->machine_started_at
                ? $this->work_completed_at->diffInMinutes(
                    $this->machine_started_at
                )
                : null
        );
    }

    /**
     * Recovery time:
     * Machine started -> Returned to service
     */
    protected function recoveryTimeMinutes(): Attribute
    {
        return Attribute::get(
            fn() => $this->machine_started_at && $this->returned_to_service_at
                ? $this->machine_started_at->diffInMinutes(
                    $this->returned_to_service_at
                )
                : null
        );
    }
}
