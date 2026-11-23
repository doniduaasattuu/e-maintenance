<?php

namespace Database\Seeders;

use App\Models\WorkOrderStatus;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class WorkOrderStatusSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $statuses = [
            ['code' => 'OPEN', 'name' => 'Open'],
            ['code' => 'ASSIGNED', 'name' => 'Assigned'],
            ['code' => 'IN_PROGRESS', 'name' => 'In Progress'],
            ['code' => 'ON_HOLD', 'name' => 'On Hold'],
            ['code' => 'COMPLETED', 'name' => 'Completed'],
        ];

        foreach ($statuses as $index => $status) {
            WorkOrderStatus::updateOrCreate(
                ['code' => $status['code']],
                [
                    'name' => $status['name'],
                    'description' => null,
                ]
            );
        }
    }
}
