<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkOrderImage extends Model
{
    protected $fillable = [
        'work_order_id',
        'work_order_log_id',
        'path',
        'category',
        'uploaded_by',
        'original_name',
    ];

    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(WorkOrder::class, 'work_order_id', 'id');
    }

    public function workOrderLog(): BelongsTo
    {
        return $this->belongsTo(WorkOrderLog::class, 'work_order_log_id', 'id');
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by', 'id');
    }
}
