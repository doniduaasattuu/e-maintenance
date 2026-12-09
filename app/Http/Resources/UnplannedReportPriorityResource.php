<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UnplannedReportPriorityResource extends JsonResource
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
            'code' => $this->code,
            'name' => $this->name,
            'sla_resolution_hours' => $this->sla_resolution_hours,
            'weight' => $this->weight,
            'description' => $this->description,
            'created_at' => $this->created_at ? $this->created_at->toFormattedDateString() : $this->created_at,
            'updated_at' => $this->created_at ? $this->updated_at->toFormattedDateString() : $this->created_at,

            'unplannedReports' => UnplannedReportResource::collection($this->whenLoaded('unplannedReports')),
        ];
    }
}
