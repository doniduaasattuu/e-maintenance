<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkOrderImageResource extends JsonResource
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
            'work_order_log_id' => $this->work_order_log_id,

            'workOrder' => new WorkOrderResource($this->whenLoaded('work_order_id')),
            'workOrderLog' => new WorkOrderLogResource($this->whenLoaded('work_order_log_id')),

            'path' => $this->path,
            'category' => $this->category,
            'uploaded_by' => $this->uploaded_by,
            'original_name' => $this->original_name,

            'created_at' => $this->created_at?->toFormattedDateString(),
            'updated_at' => $this->updated_at?->toFormattedDateString(),
        ];
    }
}
