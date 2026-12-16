<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UnplannedReportFailureCauseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        $causes = [
            ['code' => 'IMPROPER_PREVENTIVE', 'name' => 'Improper Preventive'],
            ['code' => 'IMPROPER_MAINTENANCE', 'name' => 'Improper Maintenance'],
            ['code' => 'DETERIORATE', 'name' => 'Deteriorate'],
            ['code' => 'POOR_DESIGNED', 'name' => 'Poor Designed'],
            ['code' => 'MISS_OPERATION', 'name' => 'Miss Operation'],
            ['code' => 'LACK_OF_KNOWLEDGE', 'name' => 'Lack of Knowledge'],
            ['code' => 'OTHER', 'name' => 'Other'],
        ];

        $data = array_map(fn($cause) => [
            ...$cause,
            'created_at' => $now,
            'updated_at' => $now,
        ], $causes);

        DB::table('unplanned_report_failure_causes')->upsert(
            $data,
            ['code'],
            ['name', 'updated_at']
        );
    }
}
