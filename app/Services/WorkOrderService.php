<?php

namespace App\Services;

use App\Models\WorkOrder;
use App\Models\WorkOrderLog;
use App\Models\WorkOrderImage;
use App\Models\WorkOrderStatus;
use App\Models\WorkOrderStatusHistory;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Throwable;

class WorkOrderService
{
    protected string $disk = 'public';
    protected string $storagePath = 'work-orders';

    protected function getStatusByCode(string $code): WorkOrderStatus
    {
        return WorkOrderStatus::where('code', $code)->firstOrFail();
    }

    protected function generateWorkOrderNo(): string
    {
        do {
            $number = sprintf(
                'WO-%s-%s',
                now()->format('Ym'),
                Str::upper(Str::random(6))
            );
        } while (
            WorkOrder::withTrashed()
            ->where('work_order_no', $number)
            ->exists()
        );

        return $number; // WO-202611-ABC123
    }

    public function create(array $data, int $actorId): WorkOrder
    {
        return DB::transaction(function () use ($data, $actorId) {
            $openStatus = $this->getStatusByCode('OPEN');

            $workOrder = WorkOrder::create([
                'work_order_no' => $this->generateWorkOrderNo(),
                'title' => $data['title'],
                'description' => $data['description'] ?? null,

                'work_order_status_id' => $openStatus->id,
                'work_order_priority_id' => $data['work_order_priority_id'] ?? null,

                'department_id' => $data['department_id'] ?? null,
                'work_center_id' => $data['work_center_id'] ?? null,

                'equipment_id' => $data['equipment_id'] ?? null,
                'functional_location_id' => $data['functional_location_id'] ?? null,

                'reported_by' => $actorId,
                'reported_at' => $data['reported_at'] ?? now(),
            ]);

            $this->recordStatusHistory(
                workOrder: $workOrder,
                fromStatusId: null,
                toStatusId: $openStatus->id,
                actorId: $actorId,
                note: 'Work order created.'
            );

            return $workOrder->load([
                'status',
                'priority',
                'reporter',
            ]);
        });
    }

    public function update(WorkOrder $workOrder, array $data): WorkOrder
    {
        $allowedFields = [
            'title',
            'description',
            'work_order_priority_id',
            'department_id',
            'work_center_id',
            'equipment_id',
            'functional_location_id',
        ];

        $workOrder->update(Arr::only($data, $allowedFields));

        return $workOrder->refresh()->load([
            'status',
            'priority',
            'reporter',
        ]);
    }

    public function delete(WorkOrder $workOrder): bool
    {
        return DB::transaction(function () use ($workOrder) {
            return (bool) $workOrder->delete();
        });
    }

    public function restore(WorkOrder $workOrder): bool
    {
        if (! $workOrder->trashed()) {
            return false;
        }

        return DB::transaction(function () use ($workOrder) {
            return (bool) $workOrder->restore();
        });
    }

    public function forceDelete(WorkOrder $workOrder): bool
    {
        if (! $workOrder->trashed()) {
            throw new \RuntimeException(
                'Only deleted work orders can be permanently deleted.'
            );
        }

        $imagePaths = $workOrder->images()
            ->pluck('path')
            ->all();

        DB::transaction(function () use ($workOrder, $imagePaths) {
            $workOrder->forceDelete();

            DB::afterCommit(function () use ($imagePaths) {
                foreach ($imagePaths as $path) {
                    Storage::disk($this->disk)->delete($path);
                }
            });
        });

        return true;
    }

    public function addLog(
        WorkOrder $workOrder,
        array $data,
        int $actorId
    ): WorkOrderLog {
        return DB::transaction(function () use ($workOrder, $data, $actorId) {
            if ($workOrder->trashed()) {
                throw new \RuntimeException(
                    'Cannot add activity to a deleted work order.'
                );
            }

            $log = $workOrder->wologs()->create([
                'shift_id' => $data['shift_id'],
                'recorded_by' => $actorId,
                'activity_date' => $data['activity_date'],
                'cause' => $data['cause'] ?? null,
                'action_taken' => $data['action_taken'],
                'notes' => $data['notes'] ?? null,
            ]);

            if (! empty($data['technician_ids'])) {
                $this->syncTechnicians(
                    $log,
                    $data['technician_ids']
                );
            }

            return $log->load([
                'shift',
                'recordedBy',
                'technicians',
                'images',
            ]);
        });
    }

    public function updateLog(
        WorkOrderLog $log,
        array $data
    ): WorkOrderLog {
        return DB::transaction(function () use ($log, $data) {
            $allowedFields = [
                'shift_id',
                'activity_date',
                'cause',
                'action_taken',
                'notes',
            ];

            $log->update(Arr::only($data, $allowedFields));

            if (array_key_exists('technician_ids', $data)) {
                $this->syncTechnicians(
                    $log,
                    $data['technician_ids'] ?? []
                );
            }

            return $log->refresh()->load([
                'shift',
                'recorder',
                'technicians',
                'images',
            ]);
        });
    }

    public function deleteLog(WorkOrderLog $log): bool
    {
        return DB::transaction(function () use ($log) {
            return (bool) $log->delete();
        });
    }

    public function syncTechnicians(
        WorkOrderLog $log,
        array $technicianIds
    ): void {
        $log->technicians()->sync(
            array_values(array_unique($technicianIds))
        );
    }

    public function assignTechnicians(
        WorkOrderLog $log,
        array $technicianIds
    ): void {
        $this->syncTechnicians($log, $technicianIds);
    }

    public function changeStatus(
        WorkOrder $workOrder,
        string $statusCode,
        int $actorId,
        ?string $note = null
    ): WorkOrder {
        return DB::transaction(function () use (
            $workOrder,
            $statusCode,
            $actorId,
            $note
        ) {
            $workOrder = WorkOrder::query()
                ->lockForUpdate()
                ->findOrFail($workOrder->id);

            $currentStatusId = $workOrder->work_order_status_id;

            $newStatus = $this->getStatusByCode($statusCode);

            if ($currentStatusId === $newStatus->id) {
                return $workOrder->load('status');
            }

            $workOrder->update([
                'work_order_status_id' => $newStatus->id,
                'completed_at' => $statusCode === 'COMPLETED'
                    ? now()
                    : null,
            ]);

            $this->recordStatusHistory(
                workOrder: $workOrder,
                fromStatusId: $currentStatusId,
                toStatusId: $newStatus->id,
                actorId: $actorId,
                note: $note
            );

            return $workOrder->refresh()->load('status');
        });
    }

    public function recordStatusHistory(
        WorkOrder $workOrder,
        ?int $fromStatusId,
        int $toStatusId,
        int $actorId,
        ?string $note = null
    ): WorkOrderStatusHistory {
        return $workOrder->statusHistories()->create([
            'from_status_id' => $fromStatusId,
            'to_status_id' => $toStatusId,
            'changed_by' => $actorId,
            'note' => $note,
        ]);
    }
}
