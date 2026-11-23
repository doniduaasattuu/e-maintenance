<?php

namespace Database\Seeders;

use App\Models\WorkOrderPriority;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class WorkOrderPrioritySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $priorities = [
            [
                'code' => 'LOW',
                'name' => 'Low',
                'sla_resolution_hours' => 72,
            ],
            [
                'code' => 'MEDIUM',
                'name' => 'Medium',
                'sla_resolution_hours' => 48,
            ],
            [
                'code' => 'HIGH',
                'name' => 'High',
                'sla_resolution_hours' => 24,
            ],
            [
                'code' => 'CRITICAL',
                'name' => 'Critical',
                'sla_resolution_hours' => 4,
            ],
        ];

        foreach ($priorities as $priority) {
            WorkOrderPriority::updateOrCreate(
                ['code' => $priority['code']],
                [
                    'name' => $priority['name'],
                    'sla_resolution_hours' => $priority['sla_resolution_hours'],
                ]
            );
        }
    }
}
