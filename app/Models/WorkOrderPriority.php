<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkOrderPriority extends Model
{
    protected $fillable = [
        'code',
        'name',
        'sla_resolution_hours',
        'description',
    ];

    public function workOrders(): HasMany
    {
        return $this->hasMany(WorkOrder::class, 'work_order_priority_id', 'id');
    }
}
