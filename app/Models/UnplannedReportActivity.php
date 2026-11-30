<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UnplannedReportActivity extends Model
{
    use HasFactory;

    protected $fillable = [
        'unplanned_report_id',
        'shift_id',
        'recorded_by',
        'activity_date',
        'cause',
        'action_taken',
        'notes',
    ];

    public function unplannedReport(): BelongsTo
    {
        return $this->belongsTo(UnplannedReport::class, 'unplanned_report_id', 'id');
    }

    public function shift(): BelongsTo
    {
        return $this->belongsTo(Shift::class, 'shift_id', 'id');
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by', 'id');
    }

    public function technicians(): BelongsToMany
    {
        return $this->belongsToMany(
            User::class,
            'unplanned_report_activity_users',
            'unplanned_report_activity_id',
            'user_id'
        )->withTimestamps();
    }

    public function images(): HasMany
    {
        return $this->hasMany(UnplannedReportImage::class, 'unplanned_report_activity_id', 'id');
    }
}
