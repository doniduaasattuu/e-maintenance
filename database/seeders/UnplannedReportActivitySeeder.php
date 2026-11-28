<?php

namespace Database\Seeders;

use App\Models\UnplannedReportActivity;
use Illuminate\Database\Seeder;

class UnplannedReportActivitySeeder extends Seeder
{
    public function run(): void
    {
        UnplannedReportActivity::factory(100)->create();
    }
}
