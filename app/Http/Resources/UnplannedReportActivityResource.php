<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UnplannedReportActivityResource extends JsonResource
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
            'unplanned_report_id' => $this->unplanned_report_id,
            'shift_id' => $this->shift_id,
            'recorded_by' => $this->recorded_by,

            'unplannedReport' => new UnplannedReportResource($this->whenLoaded('unplannedReport')),
            'shift' => new ShiftResource($this->whenLoaded('shift')),
            'recorder' => new UserResource($this->whenLoaded('recorder')),
            'technicians' => UserResource::collection($this->whenLoaded('technicians')),
            'images' => UnplannedReportImageResource::collection($this->whenLoaded('images')),

            'activity_date' => $this->activity_date,
            'cause' => $this->cause,
            'action_taken' => $this->action_taken,
            'notes' => $this->notes,
            'created_at' => $this->created_at ? $this->created_at?->toFormattedDateString() : $this->created_at,
            'updated_at' => $this->updated_at ? $this->updated_at?->toFormattedDateString() : $this->updated_at,

            'can' => [
                'update' => $request->user()->can('update', $this->resource),
            ]
        ];
    }
}
