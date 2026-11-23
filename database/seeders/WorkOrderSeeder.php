<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\WorkOrder;
use App\Models\WorkOrderPriority;
use App\Models\WorkOrderStatus;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WorkOrderSeeder extends Seeder
{
    public function run(): void
    {
        WorkOrder::factory(50)->create();
    }
}
