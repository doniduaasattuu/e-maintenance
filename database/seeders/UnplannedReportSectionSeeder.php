<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UnplannedReportSectionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        $sections = [
            ['code' => 'SP', 'name' => 'SP'],
            ['code' => 'WIRE', 'name' => 'Wire'],
            ['code' => 'PRESS', 'name' => 'Press'],
            ['code' => 'DRYER', 'name' => 'Dryer'],
            ['code' => 'SIZE_PRESS', 'name' => 'Size Press'],
            ['code' => 'CALENDER', 'name' => 'Calender'],
            ['code' => 'POPE_REEL', 'name' => 'Pope Reel'],
            ['code' => 'REWINDER', 'name' => 'Rewinder'],
            ['code' => 'UTILITY', 'name' => 'Utility'],
            ['code' => 'CHEMICAL', 'name' => 'Chemical'],
            ['code' => 'OTHER', 'name' => 'Other'],
        ];

        $data = array_map(fn($section) => [
            ...$section,
            'created_at' => $now,
            'updated_at' => $now,
        ], $sections);

        DB::table('unplanned_report_sections')->upsert(
            $data,
            ['code'],
            ['name', 'updated_at']
        );
    }
}
