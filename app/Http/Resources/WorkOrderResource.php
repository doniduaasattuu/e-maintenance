<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkOrderResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'work_order_no' => $this->work_order_no,
            'title' => $this->title,
            'description' => $this->description,
            'work_order_status_id' => $this->work_order_status_id,
            'work_order_priority_id' => $this->work_order_priority_id,
            'department_id' => $this->department_id,
            'work_center_id' => $this->work_center_id,
            'equipment_id' => $this->equipment_id,
            'functional_location_id' => $this->functional_location_id,
            'reported_by' => $this->reported_by,

            'status' => new WorkOrderStatusResource($this->whenLoaded('status')),
            'priority' => new WorkOrderPriorityResource($this->whenLoaded('priority')),
            'department' => new DepartmentResource($this->whenLoaded('department')),
            'workCenter' => new WorkCenterResource($this->whenLoaded('workCenter')),
            'equipment' => new EquipmentResource($this->whenLoaded('equipment')),
            'functionalLocation' => new FunctionalLocationResource($this->whenLoaded('functionalLocation')),
            'reporter' => new UserResource($this->whenLoaded('reporter')),
            'logs' => WorkOrderLogResource::collection($this->whenLoaded('logs')),
            'images' => WorkOrderImageResource::collection($this->whenLoaded('images')),
            'statusHistories' => WorkOrderStatusHistoryResource::collection($this->whenLoaded('statusHistories')),

            'reported_at' => $this->reported_at,
            'completed_at' =>  $this->completed_at,
            'deleted_at' => $this->deleted_at?->toFormattedDateString(),
            'created_at' => $this->created_at?->toFormattedDateString(),
            'updated_at' => $this->updated_at?->toFormattedDateString(),
        ];
    }
}
