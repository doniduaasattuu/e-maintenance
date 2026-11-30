<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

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

    protected function url(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->path ? Storage::url($this->path) : null,
        );
    }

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
