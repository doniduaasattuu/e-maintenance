<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UnplannedReportEquipmentType extends Model
{
    protected $fillable = [
        'code',
        'name',
    ];

    public function unplannedReports(): HasMany
    {
        return $this->hasMany(UnplannedReport::class);
    }
}
