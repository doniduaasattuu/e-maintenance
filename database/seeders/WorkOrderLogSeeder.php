<?php

namespace Database\Seeders;

use App\Models\Shift;
use App\Models\User;
use App\Models\WorkOrder;
use App\Models\WorkOrderLog;
use Illuminate\Database\Seeder;

class WorkOrderLogSeeder extends Seeder
{
    public function run(): void
    {
        WorkOrderLog::factory(100)->create();
    }
}
