<?php

namespace App\Http\Resources;

use App\Models\UnplannedReport;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UnplannedReportCategoryResource extends JsonResource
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
            'description' => $this->description,
            'created_at' => $this->created_at ? $this->created_at?->toFormattedDateString() : $this->created_at,
            'updated_at' => $this->updated_at ? $this->updated_at?->toFormattedDateString() : $this->updated_at,

            'unplannedReports' => UnplannedReportResource::collection($this->whenLoaded('unplannedReports')),
        ];
    }
}
