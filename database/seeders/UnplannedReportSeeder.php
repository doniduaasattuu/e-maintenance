<?php

namespace Database\Seeders;

use App\Models\UnplannedReport;
use Illuminate\Database\Seeder;

class UnplannedReportSeeder extends Seeder
{
    public function run(): void
    {
        $startDate = now()->subYear()->startOfMonth();
        $endDate = now()->endOfMonth();

        $currentMonth = $startDate->copy();

        while ($currentMonth->lte($endDate)) {
            $monthStart = $currentMonth->copy()->startOfMonth();
            $monthEnd = $currentMonth->copy()->endOfMonth();

            // Batasi tanggal bulan berjalan sampai hari ini.
            if ($monthEnd->greaterThan(now())) {
                $monthEnd = now()->copy();
            }

            UnplannedReport::factory(150)
                ->state(function () use ($monthStart, $monthEnd) {
                    return [
                        'reported_at' => fake()->dateTimeBetween(
                            $monthStart,
                            $monthEnd
                        ),
                    ];
                })
                ->create();

            $currentMonth->addMonth();
        }
    }
}
