<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkOrderStatus extends Model
{
    protected $fillable = [
        'code',
        'name',
        'description',
    ];

    public function workOrders(): HasMany
    {
        return $this->hasMany(WorkOrder::class, 'work_order_status_id', 'id');
    }
}
