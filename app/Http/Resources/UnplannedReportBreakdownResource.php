<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UnplannedReportBreakdownResource extends JsonResource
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

            'breakdown_started_at' => $this->breakdown_started_at,
            'work_started_at' => $this->work_started_at,
            'work_completed_at' => $this->work_completed_at,
            'machine_started_at' => $this->machine_started_at,
            'returned_to_service_at' => $this->returned_to_service_at,

            'breakdown_time_minutes' => $this->breakdown_time_minutes,
            'waiting_time_minutes' => $this->waiting_time_minutes,
            'repair_duration_minutes' => $this->repair_duration_minutes,
            'startup_waiting_time_minutes' => $this->startup_waiting_time_minutes,
            'recovery_time_minutes' => $this->recovery_time_minutes,

            'remarks' => $this->remarks,

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,

            'unplannedReport' => new UnplannedReportResource(
                $this->whenLoaded('unplannedReport')
            ),
        ];
    }
}
