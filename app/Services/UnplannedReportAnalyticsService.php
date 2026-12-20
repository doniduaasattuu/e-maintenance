<?php

namespace App\Services;

use App\Models\UnplannedReport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class UnplannedReportAnalyticsService
{
    /**
     * Main analytics entry point.
     */
    public function getAnalytics(Request $request): array
    {
        $startDate = $request->date('start_date')
            ?? now()->subYear()->startOfDay();

        $endDate = $request->date('end_date')
            ?? now()->endOfDay();

        return [
            'stats' => $this->getDashboardStats($request),

            'by_category' => $this->getReportsByCategory($request),
            'by_section' => $this->getReportsBySection($request),
            'by_failure_cause' => $this->getReportsByFailureCause($request),
            'by_equipment_type' => $this->getReportsByEquipmentType($request),
            'by_department' => $this->getReportsByDepartment($request),
            'by_machine' => $this->getReportsByMachine($request),

            'monthly_trend' => $this->getMonthlyTrend($request),

            'filters' => [
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
            ],
        ];
    }

    /**
     * Base query shared by all analytics aggregations.
     */
    protected function baseQuery(Request $request): Builder
    {
        $startDate = $request->date('start_date')
            ?? now()->subYear()->startOfDay();

        $endDate = $request->date('end_date')
            ?? now()->endOfDay();

        return UnplannedReport::query()
            ->forUserDepartment()
            ->whereBetween('unplanned_reports.reported_at', [
                $startDate->copy()->startOfDay(),
                $endDate->copy()->endOfDay(),
            ]);
    }

    /**
     * Summary KPI.
     */

    public function getDashboardStats(Request $request): array
    {
        $query = UnplannedReport::query()
            ->search($request);

        if ($request->start_date && $request->end_date) {
            $query->whereBetween('unplanned_reports.reported_at', [
                $request->start_date . ' 00:00:00',
                $request->end_date . ' 23:59:59',
            ]);
        }

        $stats = (clone $query)
            ->leftJoin(
                'unplanned_report_statuses',
                'unplanned_reports.unplanned_report_status_id',
                '=',
                'unplanned_report_statuses.id'
            )
            ->leftJoin(
                'unplanned_report_priorities',
                'unplanned_reports.unplanned_report_priority_id',
                '=',
                'unplanned_report_priorities.id'
            )
            ->selectRaw('COUNT(unplanned_reports.id) as total_jobs')
            ->selectRaw("
            SUM(
                CASE
                    WHEN unplanned_report_statuses.code = 'COMPLETED'
                    THEN 1 ELSE 0
                END
            ) as total_completed_jobs
        ")
            ->selectRaw("
            SUM(
                CASE
                    WHEN unplanned_report_statuses.code = 'IN_PROGRESS'
                    THEN 1 ELSE 0
                END
            ) as total_in_progress_jobs
        ")
            ->selectRaw('COALESCE(SUM(unplanned_report_priorities.weight), 0) as total_priority_points')
            ->first();

        $reportIds = (clone $query)
            ->select('unplanned_reports.id');

        $totalActiveTechnicians = DB::table(
            'unplanned_report_activity_users'
        )
            ->join(
                'unplanned_report_activities',
                'unplanned_report_activities.id',
                '=',
                'unplanned_report_activity_users.unplanned_report_activity_id'
            )
            ->whereIn(
                'unplanned_report_activities.unplanned_report_id',
                $reportIds
            )
            ->distinct()
            ->count('unplanned_report_activity_users.user_id');

        return [
            'total_jobs' => (int) $stats->total_jobs,
            'total_completed_jobs' => (int) $stats->total_completed_jobs,
            'total_in_progress_jobs' => (int) $stats->total_in_progress_jobs,
            'total_priority_points' => (int) $stats->total_priority_points,
            'total_active_technicians' => $totalActiveTechnicians,
        ];
    }

    /**
     * Reports grouped by category.
     */
    public function getReportsByCategory(Request $request): array
    {
        return $this->groupByRelation(
            request: $request,
            table: 'unplanned_report_categories',
            foreignKey: 'unplanned_report_category_id',
            label: 'name',
        );
    }

    /**
     * Reports grouped by section.
     */
    public function getReportsBySection(Request $request): array
    {
        return $this->groupByRelation(
            request: $request,
            table: 'unplanned_report_sections',
            foreignKey: 'unplanned_report_section_id',
            label: 'name',
        );
    }

    /**
     * Reports grouped by failure cause.
     */
    public function getReportsByFailureCause(Request $request): array
    {
        return $this->groupByRelation(
            request: $request,
            table: 'unplanned_report_failure_causes',
            foreignKey: 'unplanned_report_failure_cause_id',
            label: 'name',
        );
    }

    /**
     * Reports grouped by equipment type.
     */
    public function getReportsByEquipmentType(Request $request): array
    {
        return $this->groupByRelation(
            request: $request,
            table: 'unplanned_report_equipment_types',
            foreignKey: 'unplanned_report_equipment_type_id',
            label: 'name',
        );
    }

    /**
     * Reports grouped by department.
     */
    public function getReportsByDepartment(Request $request): array
    {
        return $this->groupByRelation(
            request: $request,
            table: 'departments',
            foreignKey: 'department_id',
            label: 'name',
        );
    }

    /**
     * Reports grouped by machine.
     */
    public function getReportsByMachine(Request $request): array
    {
        return $this->groupByRelation(
            request: $request,
            table: 'machines',
            foreignKey: 'machine_id',
            label: 'name',
        );
    }

    /**
     * Monthly report trend.
     */
    public function getMonthlyTrend(Request $request): array
    {
        return $this->baseQuery($request)
            ->selectRaw("
                DATE_FORMAT(
                    unplanned_reports.reported_at,
                    '%Y-%m'
                ) as month
            ")
            ->selectRaw('COUNT(unplanned_reports.id) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn($item) => [
                'month' => $item->month,
                'total' => (int) $item->total,
            ])
            ->toArray();
    }

    /**
     * Reusable aggregation for report grouping.
     */
    protected function groupByRelation(
        Request $request,
        string $table,
        string $foreignKey,
        string $label,
    ): array {
        return $this->baseQuery($request)
            ->leftJoin(
                $table,
                "unplanned_reports.{$foreignKey}",
                '=',
                "{$table}.id"
            )
            ->selectRaw(
                "COALESCE({$table}.{$label}, 'Unassigned') as name"
            )
            ->selectRaw('COUNT(unplanned_reports.id) as total')
            ->groupBy("{$table}.{$label}")
            ->orderByDesc('total')
            ->get()
            ->map(fn($item) => [
                'name' => $item->name,
                'total' => (int) $item->total,
            ])
            ->toArray();
    }
}
