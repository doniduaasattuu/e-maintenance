<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkOrderLogResource extends JsonResource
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
            'shift_id' => $this->shift_id,
            'recorded_by' => $this->recorded_by,

            'workOrder' => new WorkOrderResource($this->whenLoaded('workOrder')),
            'shift' => new ShiftResource($this->whenLoaded('shift')),
            'recorder' => new UserResource($this->whenLoaded('recorder')),
            'technicians' => UserResource::collection($this->whenLoaded('technicians')),
            'images' => WorkOrderImageResource::collection($this->whenLoaded('images')),

            'activity_date' => $this->activity_date,
            'cause' => $this->cause,
            'action_taken' => $this->action_taken,
            'notes' => $this->notes,
            'created_at' => $this->created_at?->toFormattedDateString(),
            'updated_at' => $this->updated_at?->toFormattedDateString(),
        ];
    }
}
