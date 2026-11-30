<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UnplannedReportImageResource extends JsonResource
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
            'unplanned_report_log_id' => $this->unplanned_report_log_id,

            'unplannedReport' => new UnplannedReportResource($this->whenLoaded('unplannedReport')),
            'activity' => new UnplannedReportActivityResource($this->whenLoaded('activity')),
            'uploader' => new UserResource($this->whenLoaded('uploader')),

            'url' => $this->url,
            'path' => $this->path,
            'category' => $this->category,
            'uploaded_by' => $this->uploaded_by,
            'original_name' => $this->original_name,

            'created_at' => $this->created_at?->toFormattedDateString(),
            'updated_at' => $this->updated_at?->toFormattedDateString(),
        ];
    }
}
