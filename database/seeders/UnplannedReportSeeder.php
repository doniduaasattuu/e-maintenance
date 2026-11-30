<?php

namespace Database\Seeders;

use App\Models\UnplannedReport;
use Illuminate\Database\Seeder;

class UnplannedReportSeeder extends Seeder
{
    public function run(): void
    {
        UnplannedReport::factory(50)->create();
    }
}
