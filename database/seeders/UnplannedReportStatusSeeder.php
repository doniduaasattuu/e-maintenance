<?php

namespace Database\Seeders;

use App\Models\UnplannedReportStatus;
use Illuminate\Database\Seeder;

class UnplannedReportStatusSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $statuses = [
            ['code' => 'IN_PROGRESS', 'name' => 'In Progress'],
            ['code' => 'COMPLETED', 'name' => 'Completed'],
        ];

        foreach ($statuses as $index => $status) {
            UnplannedReportStatus::updateOrCreate(
                ['code' => $status['code']],
                [
                    'name' => $status['name'],
                    'description' => null,
                ]
            );
        }
    }
}
