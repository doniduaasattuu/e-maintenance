<?php

namespace Database\Seeders;

use App\Models\UnplannedReportCategory;
use Illuminate\Database\Seeder;

class UnplannedReportCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'code' => 'BREAKDOWN',
                'name' => 'Breakdown',
                'description' => 'Unexpected equipment failure or malfunction.',
            ],
            [
                'code' => 'PREVENTIVE',
                'name' => 'Preventive Maintenance',
                'description' => 'Maintenance activities to prevent problems.',
            ],
            [
                'code' => 'CORRECTIVE',
                'name' => 'Corrective Maintenance',
                'description' => 'Maintenance activities to correct identified defects.',
            ],
            [
                'code' => 'EMERGENCY',
                'name' => 'Emergency Maintenance',
                'description' => 'Urgent maintenance activities requiring immediate action.',
            ],
            [
                'code' => 'TROUBLESHOOTING',
                'name' => 'Troubleshooting',
                'description' => 'Investigation and diagnosis of equipment problems.',
            ],
            [
                'code' => 'ADJUSTMENT',
                'name' => 'Adjustment',
                'description' => 'Unplanned adjustment or calibration of equipment.',
            ],
            [
                'code' => 'OTHER',
                'name' => 'Other',
                'description' => 'Other unplanned maintenance activities.',
            ],
        ];

        foreach ($categories as $category) {
            UnplannedReportCategory::updateOrCreate(
                ['code' => $category['code']],
                [
                    'name' => $category['name'],
                    'description' => $category['description'],
                    'is_active' => true,
                ]
            );
        }
    }
}
