<?php

namespace Database\Seeders;

use App\Models\UnplannedReportPriority;
use Illuminate\Database\Seeder;

class UnplannedReportPrioritySeeder extends Seeder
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
                'description' => 'Gangguan ringan dengan dampak minimal. Tidak mengganggu operasional utama dan dapat ditangani dalam jadwal normal.',
                'weight' => 1,
                'sla_resolution_hours' => 72,
            ],
            [
                'code' => 'MEDIUM',
                'name' => 'Medium',
                'description' => 'Gangguan yang memengaruhi kinerja atau fungsi peralatan, tetapi operasional masih dapat berjalan. Perlu ditangani dalam waktu yang wajar.',
                'weight' => 2,
                'sla_resolution_hours' => 48,
            ],
            [
                'code' => 'HIGH',
                'name' => 'High',
                'description' => 'Gangguan signifikan yang mengurangi kapasitas operasional, mengganggu proses produksi, atau berpotensi menyebabkan downtime jika tidak segera ditangani.',
                'weight' => 3,
                'sla_resolution_hours' => 24,
            ],
            [
                'code' => 'CRITICAL',
                'name' => 'Critical',
                'description' => 'Kondisi darurat yang menyebabkan penghentian proses produksi, kehilangan fungsi utama peralatan, atau menimbulkan risiko serius terhadap keselamatan maupun operasional. Memerlukan penanganan segera.',
                'weight' => 5,
                'sla_resolution_hours' => 4,
            ],
        ];

        foreach ($priorities as $priority) {
            UnplannedReportPriority::updateOrCreate(
                ['code' => $priority['code']],
                [
                    'name' => $priority['name'],
                    'description' => $priority['description'],
                    'weight' => $priority['weight'],
                    'sla_resolution_hours' => $priority['sla_resolution_hours'],
                ]
            );
        }
    }
}
