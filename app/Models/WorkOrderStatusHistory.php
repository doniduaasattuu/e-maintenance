<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkOrderStatusHistory extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'work_order_id',
        'from_status_id',
        'to_status_id',
        'changed_by',
        'note',
    ];

    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(WorkOrder::class, 'work_order_id', 'id');
    }

    public function fromStatus(): BelongsTo
    {
        return $this->belongsTo(WorkOrderStatus::class, 'from_status_id', 'id');
    }

    public function toStatus(): BelongsTo
    {
        return $this->belongsTo(WorkOrderStatus::class, 'to_status_id', 'id');
    }

    public function editor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by', 'id');
    }
}
