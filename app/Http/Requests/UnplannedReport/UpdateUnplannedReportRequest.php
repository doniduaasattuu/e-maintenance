<?php

namespace App\Http\Requests\UnplannedReport;

use App\Models\UnplannedReportCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUnplannedReportRequest extends FormRequest
{
    protected function isBreakdownCategory(): bool
    {
        return UnplannedReportCategory::query()
            ->whereKey($this->input('unplanned_report_category_id'))
            ->where('code', 'BREAKDOWN')
            ->exists();
    }

    public function authorize(): bool
    {
        return $this->user()->can('update_unplannedreport');
    }

    public function rules(): array
    {
        $isBreakdown = $this->isBreakdownCategory();

        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],

            'unplanned_report_category_id' => [
                'required',
                'integer',
                'exists:unplanned_report_categories,id',
            ],

            'unplanned_report_priority_id' => [
                'required',
                'integer',
                'exists:unplanned_report_priorities,id',
            ],

            'department_id' => [
                'nullable',
                'integer',
                'exists:departments,id',
            ],

            'work_center_id' => [
                'nullable',
                'integer',
                'exists:work_centers,id',
            ],

            'equipment_id' => [
                'nullable',
                'integer',
                'exists:equipments,id',
            ],

            'functional_location_id' => [
                'nullable',
                'integer',
                'exists:functional_locations,id',
            ],

            'unplanned_report_section_id' => [
                'required',
                'integer',
                'exists:unplanned_report_sections,id',
            ],

            'unplanned_report_failure_cause_id' => [
                Rule::requiredIf($isBreakdown),
                'nullable',
                'integer',
                'exists:unplanned_report_failure_causes,id',
            ],

            'unplanned_report_equipment_type_id' => [
                'required',
                'integer',
                'exists:unplanned_report_equipment_types,id',
            ],

            'machine_id' => [
                'required',
                'integer',
                'exists:machines,id',
            ],

            // BREAKDOWN
            'breakdown_started_at' => [
                'bail',
                Rule::requiredIf($isBreakdown),
                Rule::prohibitedIf(!$isBreakdown),
                'nullable',
                'date',
                'before_or_equal:now',
            ],

            'work_started_at' => [
                'bail',
                Rule::prohibitedIf(!$isBreakdown),
                'nullable',
                'date',
                'after_or_equal:breakdown_started_at',
                'before_or_equal:now',
                'required_with:work_completed_at,machine_started_at,returned_to_service_at',
            ],

            'work_completed_at' => [
                'bail',
                Rule::prohibitedIf(!$isBreakdown),
                'nullable',
                'date',
                'after_or_equal:breakdown_started_at',
                'after_or_equal:work_started_at',
                'before_or_equal:now',
                'required_with:machine_started_at,returned_to_service_at',
            ],

            'machine_started_at' => [
                'bail',
                Rule::prohibitedIf(!$isBreakdown),
                'nullable',
                'date',
                'after_or_equal:breakdown_started_at',
                'after_or_equal:work_completed_at',
                'before_or_equal:now',
                'required_with:returned_to_service_at',
            ],

            'returned_to_service_at' => [
                'bail',
                Rule::prohibitedIf(!$isBreakdown),
                'nullable',
                'date',
                'after_or_equal:breakdown_started_at',
                'after_or_equal:work_started_at',
                'after_or_equal:work_completed_at',
                'after_or_equal:machine_started_at',
                'before_or_equal:now',
            ],

            'remarks' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Work description is required.',
            'title.string' => 'Work description must be a string.',
            'title.max' => 'Work description may not exceed 255 characters.',

            'description.string' => 'Description must be a string.',

            'unplanned_report_category_id.required' => 'Category is required.',
            'unplanned_report_category_id.integer' => 'Category is invalid.',
            'unplanned_report_category_id.exists' => 'Selected category does not exist.',

            'unplanned_report_priority_id.required' => 'Priority is required.',
            'unplanned_report_priority_id.integer' => 'Priority is invalid.',
            'unplanned_report_priority_id.exists' => 'Selected priority does not exist.',

            'department_id.integer' => 'Department is invalid.',
            'department_id.exists' => 'Selected department does not exist.',

            'work_center_id.integer' => 'Work center is invalid.',
            'work_center_id.exists' => 'Selected work center does not exist.',

            'equipment_id.integer' => 'Equipment is invalid.',
            'equipment_id.exists' => 'Selected equipment does not exist.',

            'functional_location_id.integer' => 'Functional location is invalid.',
            'functional_location_id.exists' => 'Selected functional location does not exist.',
        ];
    }

    public function attributes(): array
    {
        return [
            'title' => 'work description',
            'description' => 'description',
            'unplanned_report_category_id' => 'category',
            'unplanned_report_priority_id' => 'priority',
            'department_id' => 'department',
            'work_center_id' => 'work center',
            'equipment_id' => 'equipment',
            'functional_location_id' => 'functional location',
            'unplanned_report_section_id' => 'section',
            'unplanned_report_failure_cause_id' => 'failure cause',
            'unplanned_report_equipment_type_id' => 'equipment type',
            'machine_id' => 'machine',
        ];
    }
}
