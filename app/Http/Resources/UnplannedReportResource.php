<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UnplannedReportResource extends JsonResource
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
            'report_no' => $this->report_no,
            'title' => $this->title,
            'description' => $this->description,
            'unplanned_report_category_id' => $this->unplanned_report_category_id,
            'unplanned_report_status_id' => $this->unplanned_report_status_id,
            'unplanned_report_priority_id' => $this->unplanned_report_priority_id,
            'unplanned_report_section_id' => $this->unplanned_report_section_id,
            'unplanned_report_failure_cause_id' => $this->unplanned_report_failure_cause_id,
            'unplanned_report_equipment_type_id' => $this->unplanned_report_equipment_type_id,
            'department_id' => $this->department_id,
            'work_center_id' => $this->work_center_id,
            'equipment_id' => $this->equipment_id,
            'functional_location_id' => $this->functional_location_id,
            'reported_by' => $this->reported_by,
            'machine_id' => $this->machine_id,

            'category' => new UnplannedReportCategoryResource($this->whenLoaded('category')),
            'status' => new UnplannedReportStatusResource($this->whenLoaded('status')),
            'priority' => new UnplannedReportPriorityResource($this->whenLoaded('priority')),
            'department' => new DepartmentResource($this->whenLoaded('department')),
            'workCenter' => new WorkCenterResource($this->whenLoaded('workCenter')),
            'equipment' => new EquipmentResource($this->whenLoaded('equipment')),
            'functionalLocation' => new FunctionalLocationResource($this->whenLoaded('functionalLocation')),
            'activities' => UnplannedReportActivityResource::collection($this->whenLoaded('activities')),
            'statusHistories' => UnplannedReportStatusHistoryResource::collection($this->whenLoaded('statusHistories')),
            'reporter' => new UserResource($this->whenLoaded('reporter')),
            'images' => UnplannedReportImageResource::collection($this->whenLoaded('images')),
            'breakdown' => new UnplannedReportBreakdownResource($this->whenLoaded('breakdown')),
            'machine' => new MachineResource($this->whenLoaded('machine')),

            'section' => new UnplannedReportSectionResource($this->whenLoaded('section')),
            'failureCause' => new UnplannedReportFailureCauseResource($this->whenLoaded('failureCause')),
            'equipmentType' => new UnplannedReportEquipmentTypeResource($this->whenLoaded('equipmentType')),

            'reported_at' => $this->reported_at ? Carbon::parse($this->reported_at, 'Asia/Jakarta')->format('Y-m-d h:i:s') : '',
            'completed_at' => $this->completed_at ? Carbon::parse($this->completed_at, 'Asia/Jakarta')->format('Y-m-d h:i:s') : '',

            'deleted_at' => $this->deleted_at?->toFormattedDateString(),
            'created_at' => $this->created_at?->toFormattedDateString(),
            'updated_at' => $this->updated_at?->toFormattedDateString(),

            'can' => [
                'show' => $request->user()->can('view', $this->resource),
                'update' => $request->user()->can('update', $this->resource),
                'delete' => $request->user()->can('delete', $this->resource),
                'bulk_delete' => $request->user()->can('bulkDelete'),
            ]
        ];
    }
}
