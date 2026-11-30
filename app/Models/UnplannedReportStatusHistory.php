<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UnplannedReportStatusHistory extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'unplanned_report_id',
        'from_status_id',
        'to_status_id',
        'changed_by',
        'note',
    ];

    public function unplannedReport(): BelongsTo
    {
        return $this->belongsTo(UnplannedReport::class, 'unplanned_report_id', 'id');
    }

    public function fromStatus(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportStatus::class, 'from_status_id', 'id');
    }

    public function toStatus(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportStatus::class, 'to_status_id', 'id');
    }

    public function editor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by', 'id');
    }
}
