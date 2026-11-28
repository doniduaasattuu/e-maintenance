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

        $reportedAt = fake()->dateTimeBetween('-30 days', 'now');

        return [
            'report_no' => sprintf(
                'UPR-%s-%s',
                now()->format('Ym'),
                Str::upper(Str::random(8))
            ),

            'title' => fake()->randomElement($titles),
            'description' => fake()->randomElement($descriptions),

            'unplanned_report_category_id' => $category->id,
            'unplanned_report_status_id' => $status->id,
            'unplanned_report_priority_id' => $priority->id,

            'department_id' => fake()->optional(0.8)->randomElement(
                $this->randomIds('departments')
            ),

            'work_center_id' => fake()->optional(0.8)->randomElement(
                $this->randomIds('work_centers')
            ),

            'equipment_id' => fake()->optional(0.7)->randomElement(
                $this->randomIds('equipments')
            ),

            'functional_location_id' => fake()->optional(0.7)->randomElement(
                $this->randomIds('functional_locations')
            ),

            'reported_by' => User::query()
                ->inRandomOrder()
                ->value('id'),

            'reported_at' => $reportedAt,

            'completed_at' => $status->code === 'COMPLETED'
                ? fake()->dateTimeBetween($reportedAt, 'now')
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
