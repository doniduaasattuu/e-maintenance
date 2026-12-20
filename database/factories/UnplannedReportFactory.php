<?php

namespace Database\Factories;

use App\Models\UnplannedReport;
use App\Models\UnplannedReportCategory;
use App\Models\UnplannedReportPriority;
use App\Models\UnplannedReportStatus;
use App\Models\UnplannedReportStatusHistory;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;

/**
 * @extends Factory<UnplannedReport>
 */
class UnplannedReportFactory extends Factory
{
    protected $model = UnplannedReport::class;

    private function randomId(string $table, float $chance = 0.8): mixed
    {
        static $ids = [];

        if (! array_key_exists($table, $ids)) {
            $ids[$table] = \Illuminate\Support\Facades\DB::table($table)
                ->pluck('id')
                ->all();
        }

        if (empty($ids[$table]) || fake()->boolean((int) ($chance * 100)) === false) {
            return null;
        }

        return fake()->randomElement($ids[$table]);
    }

    public function definition(): array
    {
        $titles = [
            'Inspection of electrical motor panel',
            'Repair damaged air hose',
            'Replace defective cooling fan',
            'Check lighting installation',
            'Inspect electrical cable connection',
            'Repair hydraulic pump wiring',
            'Replace damaged emergency stop button',
            'Check compressor pressure switch',
            'Repair conveyor motor connection',
            'Inspect distribution panel',
            'Check motor bearing temperature',
            'Repair faulty limit switch',
            'Replace damaged cable insulation',
            'Inspect control panel terminals',
            'Troubleshoot abnormal motor vibration',
            'Repair pneumatic valve connection',
            'Check overload relay operation',
            'Replace defective proximity sensor',
            'Inspect grounding connection',
            'Repair machine lighting circuit',
        ];

        $descriptions = [
            'Abnormal condition detected during routine inspection.',
            'Equipment requires troubleshooting and corrective maintenance.',
            'Technician reported an issue during machine operation.',
            'Further inspection is required to identify the root cause.',
            'Component condition needs to be checked and repaired.',
            'Preventive action is required to avoid equipment failure.',
            'Abnormal noise and vibration were observed during operation.',
            'Electrical connection requires inspection and tightening.',
        ];

        $category = UnplannedReportCategory::query()
            ->inRandomOrder()
            ->firstOrFail();

        $status = UnplannedReportStatus::query()
            ->inRandomOrder()
            ->firstOrFail();

        $priority = UnplannedReportPriority::query()
            ->inRandomOrder()
            ->firstOrFail();

        $reportedAt = fake()->dateTimeBetween(
            now()->subYear()->startOfDay(),
            now()->endOfDay()
        );

        return [
            'report_no' => sprintf(
                'UPR-%s-%s',
                now()->format('Ym'),
                Str::upper(Str::random(8))
            ),

            'title' => fake()->randomElement($titles),
            'description' => fake()->randomElement($descriptions),

            // Master Data
            'unplanned_report_category_id' => $category->id,
            'unplanned_report_status_id' => $status->id,
            'unplanned_report_priority_id' => $priority->id,

            'department_id' => $this->randomId('departments', 0.8),
            'work_center_id' => $this->randomId('work_centers', 0.8),
            'equipment_id' => $this->randomId('equipments', 0.7),
            'functional_location_id' => $this->randomId('functional_locations', 0.7),

            // Additional Classification
            'unplanned_report_section_id' => $this->randomId(
                'unplanned_report_sections',
                0.8
            ),

            'unplanned_report_failure_cause_id' => $this->randomId(
                'unplanned_report_failure_causes',
                0.8
            ),

            'unplanned_report_equipment_type_id' => $this->randomId(
                'unplanned_report_equipment_types',
                0.8
            ),

            'machine_id' => $this->randomId('machines', 0.8),

            // Reporter
            'reported_by' => User::query()
                ->inRandomOrder()
                ->value('id'),

            // Timestamps
            'reported_at' => $reportedAt,

            'completed_at' => $status->code === 'COMPLETED'
                ? fake()->dateTimeBetween($reportedAt, now())
                : null,
        ];
    }

    public function configure(): static
    {
        return $this->afterCreating(function (UnplannedReport $unplannedReport) {
            // Define status history sequence.
            $statusSequence = match (UnplannedReportStatus::findOrFail($unplannedReport->unplanned_report_status_id)->code) {
                'OPEN' => [
                    'OPEN',
                ],

                'ASSIGNED' => [
                    'OPEN',
                    'ASSIGNED',
                ],

                'IN_PROGRESS' => [
                    'OPEN',
                    'ASSIGNED',
                    'IN_PROGRESS',
                ],

                'ON_HOLD' => [
                    'OPEN',
                    'ASSIGNED',
                    'IN_PROGRESS',
                    'ON_HOLD',
                ],

                'COMPLETED' => [
                    'OPEN',
                    'ASSIGNED',
                    'IN_PROGRESS',
                    'COMPLETED',
                ],

                default => [],
            };

            // Get status master data.
            $statuses = UnplannedReportStatus::query()
                ->whereIn('code', $statusSequence)
                ->get()
                ->keyBy('code');

            // Create status history.
            $previousStatusId = null;

            foreach ($statusSequence as $index => $statusCode) {
                $status = $statuses->get($statusCode);

                if (! $status) {
                    continue;
                }

                UnplannedReportStatusHistory::create([
                    'unplanned_report_id' => $unplannedReport->id,
                    'from_status_id' => $previousStatusId,
                    'to_status_id' => $status->id,
                    'changed_by' => $unplannedReport->reported_by,
                    'note' => $index === 0
                        ? 'Unplanned report created.'
                        : "Status changed to {$statusCode}.",
                    'created_at' => Carbon::parse($unplannedReport->reported_at)
                        ->addMinutes($index * 30),
                ]);

                $previousStatusId = $status->id;
            }
        });
    }

    /**
     * Get random IDs from an existing master table.
     */
    private function randomIds(string $table): array
    {
        return \Illuminate\Support\Facades\DB::table($table)
            ->pluck('id')
            ->all();
    }
}
