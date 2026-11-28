<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UnplannedReportStatus extends Model
{
    protected $fillable = [
        'code',
        'name',
        'description',
    ];

    public function unplannedReports(): HasMany
    {
        return $this->hasMany(UnplannedReport::class, 'unplanned_report_status_id', 'id');
    }
}
