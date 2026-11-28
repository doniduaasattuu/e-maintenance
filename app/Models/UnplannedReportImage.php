<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UnplannedReportImage extends Model
{
    protected $fillable = [
        'unplanned_report_id',
        'unplanned_report_activity_id',
        'path',
        'category',
        'uploaded_by',
        'original_name',
    ];

    public function unplannedReport(): BelongsTo
    {
        return $this->belongsTo(UnplannedReport::class, 'unplanned_report_id', 'id');
    }

    public function activity(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportActivity::class, 'unplanned_report_activity_id', 'id');
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by', 'id');
    }
}
