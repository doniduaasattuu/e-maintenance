<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkOrderStatusHistoryResource extends JsonResource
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
            'work_order_id' => $this->work_order_id,
            'from_status_id' => $this->from_status_id,
            'to_status_id' => $this->to_status_id,
            'changed_by' => $this->changed_by,

            'workOrder' => new WorkOrderResource($this->whenLoaded('workOrder')),
            'fromStatus' => new WorkOrderStatusResource($this->whenLoaded('fromStatus')),
            'toStatus' => new WorkOrderStatusResource($this->whenLoaded('toStatus')),
            'editor' => new UserResource($this->whenLoaded('editor')),

            'note' => $this->note,
            'created_at' => $this->created_at,
        ];
    }
}
