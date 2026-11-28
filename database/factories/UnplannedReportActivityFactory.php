<?php

namespace Database\Factories;

use App\Models\Shift;
use App\Models\User;
use App\Models\UnplannedReport;
use App\Models\UnplannedReportImage;
use App\Models\UnplannedReportActivity;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UnplannedReportActivity>
 */
class UnplannedReportActivityFactory extends Factory
{
    protected $model = UnplannedReportActivity::class;

    public function definition(): array
    {
        $activities = [
            [
                'cause' => 'Abnormal temperature detected during inspection.',
                'action_taken' => 'Checked motor temperature and inspected electrical connections.',
            ],
            [
                'cause' => 'Air hose detached from its connection.',
                'action_taken' => 'Reconnected the air hose and checked for air leakage.',
            ],
            [
                'cause' => 'Cooling fan produced abnormal noise.',
                'action_taken' => 'Inspected the cooling fan and checked its bearing condition.',
            ],
            [
                'cause' => 'Several lighting fixtures were not functioning.',
                'action_taken' => 'Checked the lighting circuit and replaced defective lamps.',
            ],
            [
                'cause' => 'Loose electrical cable termination was found.',
                'action_taken' => 'Tightened cable terminals and inspected the connection.',
            ],
            [
                'cause' => 'Hydraulic pump wiring showed intermittent connection.',
                'action_taken' => 'Inspected wiring connections and performed troubleshooting.',
            ],
            [
                'cause' => 'Emergency stop button was damaged.',
                'action_taken' => 'Replaced the emergency stop button and tested its operation.',
            ],
            [
                'cause' => 'Compressor pressure switch required inspection.',
                'action_taken' => 'Checked pressure switch operation and verified its wiring.',
            ],
            [
                'cause' => 'Conveyor motor connection was suspected to be loose.',
                'action_taken' => 'Inspected motor terminals and checked cable connections.',
            ],
            [
                'cause' => 'Distribution panel required routine inspection.',
                'action_taken' => 'Performed visual inspection and checked panel components.',
            ],
        ];

        $activity = fake()->randomElement($activities);

        return [
            'unplanned_report_id' => UnplannedReport::factory(),

            'shift_id' => Shift::query()
                ->inRandomOrder()
                ->value('id'),

            'recorded_by' => User::query()
                ->inRandomOrder()
                ->value('id'),

            'activity_date' => fake()->dateTimeBetween('-30 days', 'now')
                ->format('Y-m-d'),

            'cause' => $activity['cause'],
            'action_taken' => $activity['action_taken'],

            'notes' => fake()->optional(0.6)->sentence(),
        ];
    }

    public function configure(): static
    {
        return $this->afterCreating(function (UnplannedReportActivity $activity) {
            // Assign technicians.
            $technicianIds = User::query()
                ->inRandomOrder()
                ->limit(fake()->numberBetween(1, 3))
                ->pluck('id')
                ->all();

            $activity->technicians()->sync($technicianIds);

            // Create dummy images.
            $imageCategories = [
                'before',
                'during',
                'after',
                'supporting',
            ];

            $imageCount = fake()->numberBetween(1, 3);

            foreach (
                collect($imageCategories)
                    ->shuffle()
                    ->take($imageCount) as $category
            ) {
                UnplannedReportImage::create([
                    'unplanned_report_id' => $activity->unplanned_report_id,
                    'unplanned_report_activity_id' => $activity->id,
                    'path' => 'images/unplanned-reports/example.jpg',
                    'category' => $category,
                    'original_name' => 'example.jpg',
                    'uploaded_by' => $activity->recorded_by,
                ]);
            }
        });
    }
}
