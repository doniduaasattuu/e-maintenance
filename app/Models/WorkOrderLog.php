<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkOrderLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'work_order_id',
        'shift_id',
        'recorded_by',
        'activity_date',
        'cause',
        'action_taken',
        'notes',
    ];

    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(WorkOrder::class, 'work_order_id', 'id');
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
        return $this->belongsToMany(User::class, 'work_order_log_users')->withTimestamps();
    }

    public function images(): HasMany
    {
        return $this->hasMany(WorkOrderImage::class, 'work_order_log_id', 'id');
    }
}
