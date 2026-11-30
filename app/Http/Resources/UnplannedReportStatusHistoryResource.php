<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UnplannedReportStatusHistoryResource extends JsonResource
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
            'from_status_id' => $this->from_status_id,
            'to_status_id' => $this->to_status_id,
            'changed_by' => $this->changed_by,

            'unplannedReport' => new UnplannedReportResource($this->whenLoaded('unplannedReport')),
            'fromStatus' => new UnplannedReportStatusResource($this->whenLoaded('fromStatus')),
            'toStatus' => new UnplannedReportStatusResource($this->whenLoaded('toStatus')),
            'editor' => new UserResource($this->whenLoaded('editor')),

            'note' => $this->note,
            'created_at' => $this->created_at,
        ];
    }
}
