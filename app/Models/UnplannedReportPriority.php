<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UnplannedReportPriority extends Model
{
    protected $fillable = [
        'code',
        'name',
        'sla_resolution_hours',
        'weight',
        'description',
    ];

    public function unplannedReports(): HasMany
    {
        return $this->hasMany(UnplannedReport::class, 'unplanned_report_priority_id', 'id');
    }
}
