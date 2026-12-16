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
        'repair_started_at',
        'restored_at',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'breakdown_started_at' => 'datetime',
            'repair_started_at' => 'datetime',
            'restored_at' => 'datetime',
        ];
    }

    public function unplannedReport(): BelongsTo
    {
        return $this->belongsTo(UnplannedReport::class);
    }

    protected function breakdownTimeMinutes(): Attribute
    {
        return Attribute::get(
            fn() => $this->restored_at
                ? $this->breakdown_started_at->diffInMinutes($this->restored_at)
                : null
        );
    }

    protected function waitingTimeMinutes(): Attribute
    {
        return Attribute::get(
            fn() => $this->repair_started_at
                ? $this->breakdown_started_at->diffInMinutes($this->repair_started_at)
                : null
        );
    }

    protected function repairDurationMinutes(): Attribute
    {
        return Attribute::get(
            fn() => $this->repair_started_at && $this->restored_at
                ? $this->repair_started_at->diffInMinutes($this->restored_at)
                : null
        );
    }
}
