<?php

namespace App\Services;

use App\Models\Shift;
use App\Models\UnplannedReport;
use App\Models\UnplannedReportActivity;
use App\Models\UnplannedReportCategory;
use App\Models\UnplannedReportImage;
use App\Models\UnplannedReportStatus;
use App\Models\UnplannedReportStatusHistory;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class UnplannedReportService
{
    protected string $disk = 'public';
    protected string $storagePath = 'images/unplanned-reports';

    protected function getStatusByCode(string $code): UnplannedReportStatus
    {
        return UnplannedReportStatus::where('code', $code)->firstOrFail();
    }

    protected function generateUnplannedReportNo(): string
    {
        do {
            $number = sprintf(
                'UPR-%s-%s',
                now()->format('Ym'),
                Str::upper(Str::random(6))
            );
        } while (
            UnplannedReport::withTrashed()
            ->where('report_no', $number)
            ->exists()
        );

        return $number; // UPR-202611-ABC123
    }

    public function create(array $data, int $actorId): UnplannedReport
    {
        $storedImages = [];
        $now = Carbon::now('Asia/Jakarta');

        try {
            return DB::transaction(function () use ($data, $actorId, $storedImages, $now) {
                /*
            |--------------------------------------------------------------------------
            | 1. Create Unplanned Report
            |--------------------------------------------------------------------------
            */
                $isBreakdown = UnplannedReportCategory::query()
                    ->whereKey($data['unplanned_report_category_id'])
                    ->where('code', 'BREAKDOWN')
                    ->exists();

                $status = UnplannedReportStatus::where(
                    'code',
                    $data['mark_as_completed'] ? 'COMPLETED' : 'IN_PROGRESS',
                )->firstOrFail();

                $unplannedReport = UnplannedReport::create([
                    'report_no' => $this->generateUnplannedReportNo(),
                    'title' => $data['title'],
                    'description' => $data['description'] ?? null,
                    'unplanned_report_category_id' => $data['unplanned_report_category_id'],
                    'unplanned_report_priority_id' => $data['unplanned_report_priority_id'],
                    'unplanned_report_status_id' => $status->id,
                    'department_id' => $data['department_id'] ?? null,
                    'work_center_id' => $data['work_center_id'] ?? null,
                    'equipment_id' => $data['equipment_id'] ?? null,
                    'functional_location_id' => $data['functional_location_id'] ?? null,
                    'unplanned_report_section_id' => $data['unplanned_report_section_id'],
                    'unplanned_report_failure_cause_id' => $data['unplanned_report_failure_cause_id'],
                    'unplanned_report_equipment_type_id' => $data['unplanned_report_equipment_type_id'],
                    'machine_id' => $data['machine_id'],
                    'reported_by' => $actorId,
                    'reported_at' => $now,
                    'completed_at' => $data['mark_as_completed']
                        ? $now
                        : null,
                ]);

                if ($isBreakdown) {
                    $unplannedReport->breakdown()->create([
                        'breakdown_started_at' => $data['breakdown_started_at'],
                        'work_started_at' => $data['work_started_at'] ?? null,
                        'work_completed_at' => $data['work_completed_at'] ?? null,
                        'machine_started_at' => $data['machine_started_at'] ?? null,
                        'returned_to_service_at' => $data['returned_to_service_at'] ?? null,
                        'remarks' => $data['remarks'] ?? null,
                    ]);
                }

                /*
            |--------------------------------------------------------------------------
            | 2. Create Initial Activity
            |--------------------------------------------------------------------------
            */

                $activity = $unplannedReport->activities()->create([
                    'shift_id' => $data['shift_id'],
                    'recorded_by' => $actorId,
                    'activity_date' => Carbon::parse($data['activity_date'])->setTimeFrom(now()),
                    'cause' => $data['cause'] ?? null,
                    'action_taken' => $data['action_taken'],
                    'notes' => $data['notes'] ?? null,
                ]);

                $this->recordStatusHistory(
                    unplannedReport: $unplannedReport,
                    fromStatusId: null,
                    toStatusId: $status->id,
                    actorId: $actorId,
                    note: 'Unplanned report created.',
                );

                /*
            |--------------------------------------------------------------------------
            | 3. Sync Technicians
            |--------------------------------------------------------------------------
            */

                $this->syncTechnicians(
                    activity: $activity,
                    technicianIds: $data['technician_ids'] ?? [],
                );

                /*
            |--------------------------------------------------------------------------
            | 4. Store Images
            |--------------------------------------------------------------------------
            */

                if (request()->hasFile('images')) {
                    foreach (request()->file('images') as $image) {
                        $path = $image->store($this->storagePath . '/' . $unplannedReport->report_no, 'public');

                        if (!$path) {
                            throw new \RuntimeException(
                                'Failed to upload unplanned report image.'
                            );
                        }

                        $storedImages[] = $path;

                        UnplannedReportImage::create([
                            'unplanned_report_id' => $unplannedReport->id,
                            'unplanned_report_activity_id' => $activity->id,
                            'path' => $path,
                            'category' => null,
                            'uploaded_by' => $actorId,
                            'original_name' => $image->getClientOriginalName(),
                        ]);
                    }
                }

                /*
            |--------------------------------------------------------------------------
            | 5. Return Report
            |--------------------------------------------------------------------------
            */

                return $unplannedReport->load([
                    'category',
                    'department',
                    'workCenter',
                    'equipment',
                    'functionalLocation',
                    'reporter',
                    'activities.shift',
                    'activities.recorder',
                    'activities.technicians',
                    'activities.images',
                ]);
            });
        } catch (Throwable $exception) {
            /*
        |--------------------------------------------------------------------------
        | Cleanup Uploaded Files When Transaction Fails
        |--------------------------------------------------------------------------
        */

            if (!empty($storedImages)) {
                Storage::disk($this->disk)->delete($storedImages);
            }

            throw $exception;
        }
    }


    public function update(
        UnplannedReport $unplannedReport,
        array $data,
    ): UnplannedReport {
        return DB::transaction(function () use ($unplannedReport, $data) {
            $isBreakdown = UnplannedReportCategory::query()
                ->whereKey($data['unplanned_report_category_id'])
                ->where('code', 'BREAKDOWN')
                ->exists();

            $allowedFields = [
                'title',
                'description',
                'unplanned_report_category_id',
                'unplanned_report_priority_id',
                'department_id',
                'work_center_id',
                'equipment_id',
                'functional_location_id',
                'unplanned_report_section_id',
                'unplanned_report_failure_cause_id',
                'unplanned_report_equipment_type_id',
                'machine_id',
            ];

            $unplannedReport->update(
                Arr::only($data, $allowedFields),
            );

            if ($isBreakdown) {
                $unplannedReport->breakdown()->updateOrCreate(
                    [
                        'unplanned_report_id' => $unplannedReport->id,
                    ],
                    [
                        'breakdown_started_at' => $data['breakdown_started_at'],
                        'work_started_at' => $data['work_started_at'] ?? null,
                        'work_completed_at' => $data['work_completed_at'] ?? null,
                        'repair_started_at' => $data['repair_started_at'] ?? null,
                        'machine_started_at' => $data['machine_started_at'] ?? null,
                        'returned_to_service_at' => $data['returned_to_service_at'] ?? null,
                        'remarks' => $data['remarks'] ?? null,
                    ],
                );
            } else {
                $unplannedReport->breakdown()->delete();
            }

            return $unplannedReport->refresh()->load([
                'category',
                'status',
                'priority',
                'department',
                'workCenter',
                'equipment',
                'functionalLocation',
                'reporter',
                'breakdown',
                'activities.shift',
                'activities.recorder',
                'activities.technicians',
                'activities.images',
                'statusHistories.fromStatus',
                'statusHistories.toStatus',
                'statusHistories.editor',
            ]);
        });
    }

    public function delete(UnplannedReport $unplannedReport): bool
    {
        return DB::transaction(function () use ($unplannedReport) {
            return (bool) $unplannedReport->delete();
        });
    }

    public function restore(UnplannedReport $unplannedReport): bool
    {
        if (! $unplannedReport->trashed()) {
            return false;
        }

        return DB::transaction(function () use ($unplannedReport) {
            return (bool) $unplannedReport->restore();
        });
    }

    public function forceDelete(UnplannedReport $unplannedReport): void
    {
        if (!$unplannedReport->trashed()) {
            throw new \LogicException(
                'Only deleted unplanned reports can be permanently deleted.'
            );
        }

        DB::transaction(function () use ($unplannedReport) {
            $unplannedReport->load([
                'activities.images',
                'statusHistories',
            ]);

            // Delete related image records
            foreach ($unplannedReport->activities as $activity) {
                $activity->images()->delete();
            }

            // Delete related activities
            $unplannedReport->activities()->delete();

            // Delete status histories
            $unplannedReport->statusHistories()->delete();

            // Permanently delete the report
            $unplannedReport->forceDelete();
        });

        // Delete the entire report directory after the database transaction succeeds
        $directoryPath = $this->storagePath . '/' . $unplannedReport->report_no;

        if (Storage::disk('public')->exists($directoryPath)) {

            Storage::disk('public')->deleteDirectory($directoryPath);
        }
    }

    public function addActivity(
        UnplannedReport $unplannedReport,
        array $data,
        int $actorId,
    ): UnplannedReport {
        $storedImages = [];
        $now = Carbon::now("Asia/Jakarta");

        try {
            return DB::transaction(function () use (
                $unplannedReport,
                $data,
                $actorId,
                $storedImages,
                $now,
            ) {
                /*
            |--------------------------------------------------------------------------
            | 1. Lock Unplanned Report
            |--------------------------------------------------------------------------
            */

                $report = UnplannedReport::query()
                    ->lockForUpdate()
                    ->findOrFail($unplannedReport->id);

                $currentStatus = $report->status;

                /*
            |--------------------------------------------------------------------------
            | 2. Determine New Status
            |--------------------------------------------------------------------------
            */

                $newStatusCode = $data['mark_as_completed']
                    ? 'COMPLETED'
                    : 'IN_PROGRESS';

                $newStatus = UnplannedReportStatus::query()
                    ->where('code', $newStatusCode)
                    ->firstOrFail();

                /*
            |--------------------------------------------------------------------------
            | 3. Create Activity
            |--------------------------------------------------------------------------
            */

                $activityDate = Carbon::parse($data['activity_date'])
                    ->setTimeFrom($now);

                $activity = $report->activities()->create([
                    'shift_id' => $data['shift_id'],
                    'recorded_by' => $actorId,
                    'activity_date' => $activityDate,
                    'cause' => $data['cause'] ?? null,
                    'action_taken' => $data['action_taken'],
                    'notes' => $data['notes'] ?? null,
                ]);

                /*
            |--------------------------------------------------------------------------
            | 4. Sync Technicians
            |--------------------------------------------------------------------------
            */

                $this->syncTechnicians(
                    activity: $activity,
                    technicianIds: $data['technician_ids'] ?? [],
                );

                /*
            |--------------------------------------------------------------------------
            | 5. Store Activity Images
            |--------------------------------------------------------------------------
            */

                if (request()->hasFile('images')) {
                    foreach (request()->file('images') as $image) {
                        $path = $image->store($this->storagePath . '/' . $unplannedReport->id, 'public');

                        if (!$path) {
                            throw new \RuntimeException(
                                'Failed to upload unplanned report image.'
                            );
                        }

                        $storedImages[] = $path;

                        UnplannedReportImage::create([
                            'unplanned_report_id' => $unplannedReport->id,
                            'unplanned_report_activity_id' => $activity->id,
                            'path' => $path,
                            'category' => null,
                            'uploaded_by' => $actorId,
                            'original_name' => $image->getClientOriginalName() ?? 'Untitled',
                        ]);
                    }
                }

                /*
            |--------------------------------------------------------------------------
            | 6. Update Report Status
            |--------------------------------------------------------------------------
            */

                $statusChanged = $currentStatus?->code !== $newStatusCode;

                if ($statusChanged) {
                    $report->update([
                        'unplanned_report_status_id' => $newStatus->id,
                        'completed_at' => $data['mark_as_completed']
                            ? $now
                            : null,
                    ]);

                    /*
                |--------------------------------------------------------------------------
                | 7. Record Status History
                |--------------------------------------------------------------------------
                */

                    $note = match (true) {
                        $currentStatus?->code === 'COMPLETED'
                            && $newStatusCode === 'IN_PROGRESS'
                        => 'Report reopened by adding a new activity.',

                        $newStatusCode === 'COMPLETED'
                        => 'Report marked as completed.',

                        default
                        => 'Report status changed to In Progress.',
                    };

                    $this->recordStatusHistory(
                        unplannedReport: $report,
                        fromStatusId: $currentStatus?->id,
                        toStatusId: $newStatus->id,
                        actorId: $actorId,
                        note: $note,
                    );
                }

                /*
            |--------------------------------------------------------------------------
            | 8. Return Updated Report
            |--------------------------------------------------------------------------
            */

                return $report->refresh()->load([
                    'category',
                    'status',
                    'priority',
                    'department',
                    'workCenter',
                    'equipment',
                    'functionalLocation',
                    'reporter',
                    'activities.shift',
                    'activities.recorder',
                    'activities.technicians',
                    'activities.images',
                    'statusHistories.fromStatus',
                    'statusHistories.toStatus',
                    'statusHistories.editor',
                ]);
            });
        } catch (Throwable $exception) {
            /*
        |--------------------------------------------------------------------------
        | Cleanup Uploaded Files When Transaction Fails
        |--------------------------------------------------------------------------
        */

            if (!empty($storedImages)) {
                Storage::disk($this->disk)->delete($storedImages);
            }

            throw $exception;
        }
    }

    public function updateActivity(
        UnplannedReport $unplannedReport,
        UnplannedReportActivity $activity,
        array $data,
        int $actorId,
    ): UnplannedReport {
        if ($activity->unplanned_report_id !== $unplannedReport->id) {
            abort(404);
        }

        $storedImages = [];
        $directoryPath = $this->storagePath . '/' . $unplannedReport->report_no;

        try {
            return DB::transaction(function () use (
                $unplannedReport,
                $activity,
                $data,
                $actorId,
                $storedImages,
                $directoryPath,
            ) {
                $now = Carbon::now('Asia/Jakarta');

                $report = UnplannedReport::query()
                    ->lockForUpdate()
                    ->findOrFail($unplannedReport->id);

                $activity = $report->activities()
                    ->lockForUpdate()
                    ->findOrFail($activity->id);

                // Update activity data
                $activity->update([
                    'activity_date' => Carbon::parse($data['activity_date'])
                        ->setTimeFrom(now()),
                    'shift_id' => $data['shift_id'],
                    'cause' => $data['cause'] ?? null,
                    'action_taken' => $data['action_taken'],
                    'notes' => $data['notes'] ?? null,
                ]);

                // Update technicians
                $activity->technicians()->sync(
                    array_unique($data['technician_ids'])
                );

                // Append new images without deleting existing images
                if (request()->hasFile('images')) {
                    foreach (request()->file('images') as $image) {
                        $path = $image->store($directoryPath, 'public');

                        if (!$path) {
                            throw new \RuntimeException(
                                'Failed to upload unplanned report image.'
                            );
                        }

                        $storedImages[] = $path;

                        UnplannedReportImage::create([
                            'unplanned_report_id' => $unplannedReport->id,
                            'unplanned_report_activity_id' => $activity->id,
                            'path' => $path,
                            'category' => null,
                            'uploaded_by' => $actorId,
                            'original_name' => $image->getClientOriginalName() ?? 'Untitled',
                        ]);
                    }
                }

                // foreach ($data['images'] ?? [] as $image) {
                //     if (!$image instanceof UploadedFile || !$image->isValid()) {
                //         throw new \RuntimeException('Invalid uploaded image.');
                //     }

                //     $path = $image->store($directory, $this->disk);

                //     if (!$path) {
                //         throw new \RuntimeException('Failed to store uploaded image.');
                //     }

                //     $storedImages[] = $path;

                //     $activity->images()->create([
                //         'path' => $path,
                //         'category' => null,
                //     ]);
                // }

                // Update report status
                $currentStatus = $report->status;

                $newStatusCode = $data['mark_as_completed']
                    ? 'COMPLETED'
                    : 'IN_PROGRESS';

                $newStatus = UnplannedReportStatus::query()
                    ->where('code', $newStatusCode)
                    ->firstOrFail();

                if ($currentStatus?->code !== $newStatusCode) {
                    $report->update([
                        'unplanned_report_status_id' => $newStatus->id,
                        'completed_at' => $newStatusCode === 'COMPLETED'
                            ? $now
                            : null,
                    ]);

                    $this->recordStatusHistory(
                        unplannedReport: $report,
                        fromStatusId: $currentStatus?->id,
                        toStatusId: $newStatus->id,
                        actorId: $actorId,
                        note: $newStatusCode === 'COMPLETED'
                            ? 'Report marked as completed.'
                            : 'Report reopened by updating an activity.',
                    );
                }

                return $report->refresh()->load([
                    'category',
                    'status',
                    'priority',
                    'department',
                    'workCenter',
                    'equipment',
                    'functionalLocation',
                    'reporter',
                    'activities.shift',
                    'activities.recorder',
                    'activities.technicians',
                    'activities.images',
                    'statusHistories.fromStatus',
                    'statusHistories.toStatus',
                    'statusHistories.editor',
                ]);
            });
        } catch (Throwable $exception) {
            if (!empty($storedImages)) {
                Storage::disk($this->disk)->delete($storedImages);
            }

            throw $exception;
        }
    }

    public function deleteActivity(UnplannedReportActivity $activity): bool
    {
        return DB::transaction(function () use ($activity) {
            return (bool) $activity->delete();
        });
    }

    public function syncTechnicians(
        UnplannedReportActivity $activity,
        array $technicianIds
    ): void {
        $activity->technicians()->sync(
            array_values(array_unique($technicianIds))
        );
    }

    public function assignTechnicians(
        UnplannedReportActivity $activity,
        array $technicianIds
    ): void {
        $this->syncTechnicians($activity, $technicianIds);
    }

    public function changeStatus(
        UnplannedReport $unplannedReport,
        string $statusCode,
        int $actorId,
        ?string $note = null
    ): UnplannedReport {
        return DB::transaction(function () use (
            $unplannedReport,
            $statusCode,
            $actorId,
            $note
        ) {
            $unplannedReport = UnplannedReport::query()
                ->lockForUpdate()
                ->findOrFail($unplannedReport->id);

            $currentStatusId = $unplannedReport->unplanned_report_status_id;
            $now = Carbon::now('Asia/Jakarta');

            $newStatus = $this->getStatusByCode($statusCode);

            if ($currentStatusId === $newStatus->id) {
                return $unplannedReport->load('status');
            }

            $unplannedReport->update([
                'unplanned_report_status_id' => $newStatus->id,
                'completed_at' => $statusCode === 'COMPLETED'
                    ? $now
                    : null,
            ]);

            $this->recordStatusHistory(
                unplannedReport: $unplannedReport,
                fromStatusId: $currentStatusId,
                toStatusId: $newStatus->id,
                actorId: $actorId,
                note: $note
            );

            return $unplannedReport->refresh()->load('status');
        });
    }

    public function recordStatusHistory(
        UnplannedReport $unplannedReport,
        ?int $fromStatusId,
        int $toStatusId,
        int $actorId,
        ?string $note = null
    ): UnplannedReportStatusHistory {
        return $unplannedReport->statusHistories()->create([
            'from_status_id' => $fromStatusId,
            'to_status_id' => $toStatusId,
            'changed_by' => $actorId,
            'note' => $note,
        ]);
    }

    public function defaultShift()
    {

        $now = Carbon::now('Asia/Jakarta')->format('H:i');

        $defaultShift = Shift::query()
            ->where('name', '!=', 'Non Shift')
            ->get()
            ->first(function ($shift) use ($now) {
                $start = substr($shift->start_time, 0, 5);
                $end = substr($shift->end_time, 0, 5);

                if ($start < $end) {
                    return $now >= $start && $now < $end;
                }

                return $now >= $start || $now < $end;
            });

        return $defaultShift;
    }

    public function complete(
        UnplannedReport $unplannedReport,
        array $data,
        int $actorId,
    ): UnplannedReport {
        return DB::transaction(function () use (
            $unplannedReport,
            $data,
            $actorId,
        ) {
            $report = UnplannedReport::query()
                ->lockForUpdate()
                ->findOrFail($unplannedReport->id);

            $currentStatus = $report->status;

            // Prevent duplicate status history
            if ($currentStatus?->code === 'COMPLETED') {
                return $report->load([
                    'status',
                    'statusHistories.status',
                    'statusHistories.reporter',
                ]);
            }

            $completedStatus = UnplannedReportStatus::query()
                ->where('code', 'COMPLETED')
                ->firstOrFail();

            $report->update([
                'unplanned_report_status_id' => $completedStatus->id,
                'completed_at' => now(),
            ]);

            $this->recordStatusHistory(
                unplannedReport: $report,
                fromStatusId: $currentStatus?->id,
                toStatusId: $completedStatus->id,
                actorId: $actorId,
                note: filled($data['note'] ?? null)
                    ? $data['note']
                    : 'Report marked as completed.',
            );

            return $report->refresh()->load([
                'category',
                'status',
                'priority',
                'department',
                'workCenter',
                'equipment',
                'functionalLocation',
                'reporter',
                'activities.shift',
                'activities.recorder',
                'activities.technicians',
                'activities.images',
                'statusHistories.fromStatus',
                'statusHistories.toStatus',
                'statusHistories.editor',
            ]);
        });
    }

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

    public function getLeaderboards(Request $request): array
    {
        /*
    |--------------------------------------------------------------------------
    | Base Query
    |--------------------------------------------------------------------------
    | Menggunakan filter yang sama dengan Unplanned Report list.
    */

        $query = UnplannedReport::query()
            ->search($request);

        if ($request->start_date && $request->end_date) {
            $query->whereBetween('unplanned_reports.reported_at', [
                $request->start_date . ' 00:00:00',
                $request->end_date . ' 23:59:59',
            ]);
        }

        /*
    |--------------------------------------------------------------------------
    | Filtered Reports
    |--------------------------------------------------------------------------
    */
        $filteredReports = (clone $query)
            ->reorder()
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
            ->select([
                'unplanned_reports.id',
                'unplanned_reports.reported_by',
                'unplanned_report_statuses.code as status_code',
            ])
            ->selectRaw(
                'COALESCE(unplanned_report_priorities.weight, 0) as priority_weight'
            );

        $totalReports = (clone $query)
            ->count('unplanned_reports.id');

        /*
    |--------------------------------------------------------------------------
    | Reporting Personnel Ranking
    |--------------------------------------------------------------------------
    */

        $reportingPersonnel = DB::query()
            ->fromSub(
                (clone $filteredReports)->toBase(),
                'filtered_reports'
            )
            ->join(
                'users',
                'users.id',
                '=',
                'filtered_reports.reported_by'
            )
            ->select([
                'users.id',
                'users.name',
            ])
            ->selectRaw(
                'COUNT(DISTINCT filtered_reports.id) as total_reports'
            )
            ->selectRaw(
                'SUM(filtered_reports.priority_weight) as priority_points'
            )
            ->groupBy('users.id', 'users.name')
            ->orderByDesc('priority_points')
            ->orderByDesc('total_reports')
            ->orderBy('users.name')
            ->limit(20)
            ->get()
            ->map(function ($reporter) use ($totalReports) {
                $reporter->total_reports = (int) $reporter->total_reports;
                $reporter->priority_points = (int) $reporter->priority_points;

                $reporter->percentage = $totalReports > 0
                    ? round(
                        ($reporter->total_reports / $totalReports) * 100,
                        1
                    )
                    : 0;

                return $reporter;
            })
            ->values()
            ->map(function ($reporter, $index) {
                return [
                    'rank' => $index + 1,
                    'id' => $reporter->id,
                    'name' => $reporter->name,
                    'total_reports' => $reporter->total_reports,
                    'priority_points' => $reporter->priority_points,
                    'percentage' => $reporter->percentage,
                ];
            });

        /*
    |--------------------------------------------------------------------------
    | Technician Jobs
    |--------------------------------------------------------------------------
    | Satu teknisi hanya dihitung satu kali untuk satu report,
    | meskipun terlibat dalam beberapa activity.
    */

        $technicianJobs = DB::table(
            'unplanned_report_activity_users as activity_users'
        )
            ->join(
                'unplanned_report_activities as activities',
                'activities.id',
                '=',
                'activity_users.unplanned_report_activity_id'
            )
            ->joinSub(
                (clone $filteredReports)->toBase(),
                'filtered_reports',
                function ($join) {
                    $join->on(
                        'filtered_reports.id',
                        '=',
                        'activities.unplanned_report_id'
                    );
                }
            )
            ->select([
                'activity_users.user_id',
                'filtered_reports.id as report_id',
                'filtered_reports.status_code',
                'filtered_reports.priority_weight',
            ])
            ->distinct();

        /*
    |--------------------------------------------------------------------------
    | Technician Performance Ranking
    |--------------------------------------------------------------------------
    */

        $technicians = DB::query()
            ->fromSub($technicianJobs, 'technician_jobs')
            ->join(
                'users',
                'users.id',
                '=',
                'technician_jobs.user_id'
            )
            ->select([
                'users.id',
                'users.name',
            ])
            ->selectRaw(
                'COUNT(technician_jobs.report_id) as jobs_done'
            )
            ->selectRaw("
            COUNT(
                CASE
                    WHEN technician_jobs.status_code = 'COMPLETED'
                    THEN technician_jobs.report_id
                END
            ) as completed
        ")
            ->selectRaw("
            COUNT(
                CASE
                    WHEN technician_jobs.status_code = 'IN_PROGRESS'
                    THEN technician_jobs.report_id
                END
            ) as in_progress
        ")
            ->selectRaw("
            SUM(
                CASE
                    WHEN technician_jobs.status_code = 'COMPLETED'
                    THEN technician_jobs.priority_weight
                    ELSE 0
                END
            ) as completed_points
        ")
            ->selectRaw("
            SUM(
                CASE
                    WHEN technician_jobs.status_code = 'IN_PROGRESS'
                    THEN technician_jobs.priority_weight * 0.3
                    ELSE 0
                END
            ) as in_progress_points
        ")
            ->selectRaw("
            SUM(
                CASE
                    WHEN technician_jobs.status_code = 'COMPLETED'
                    THEN technician_jobs.priority_weight

                    WHEN technician_jobs.status_code = 'IN_PROGRESS'
                    THEN technician_jobs.priority_weight * 0.3

                    ELSE 0
                END
            ) as performance_score
        ")
            ->groupBy('users.id', 'users.name')
            ->orderByDesc('performance_score')
            ->orderByDesc('jobs_done')
            ->orderBy('users.name')
            ->limit(20)
            ->get()
            ->values()
            ->map(function ($technician, $index) {
                return [
                    'rank' => $index + 1,
                    'id' => $technician->id,
                    'name' => $technician->name,
                    'jobs_done' => (int) $technician->jobs_done,
                    'completed' => (int) $technician->completed,
                    'in_progress' => (int) $technician->in_progress,
                    'completed_points' => (int) $technician->completed_points,
                    'in_progress_points' => round(
                        (float) $technician->in_progress_points,
                        1
                    ),
                    'performance_score' => round(
                        (float) $technician->performance_score,
                        1
                    ),
                ];
            });

        return [
            'reporting_personnel' => $reportingPersonnel,
            'technicians' => $technicians,
        ];
    }
}
