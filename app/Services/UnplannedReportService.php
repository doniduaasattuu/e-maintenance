<?php

namespace App\Services;

use App\Models\Shift;
use App\Models\UnplannedReport;
use App\Models\UnplannedReportActivity;
use App\Models\UnplannedReportImage;
use App\Models\UnplannedReportStatus;
use App\Models\UnplannedReportStatusHistory;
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
                    'reported_by' => $actorId,
                    'reported_at' => $now,
                    'completed_at' => $data['mark_as_completed']
                        ? $now
                        : null,
                ]);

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
        $allowedFields = [
            'title',
            'description',
            'unplanned_report_category_id',
            'unplanned_report_priority_id',
            'department_id',
            'work_center_id',
            'equipment_id',
            'functional_location_id',
        ];

        $unplannedReport->update(
            Arr::only($data, $allowedFields),
        );

        return $unplannedReport->refresh()->load([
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
}
