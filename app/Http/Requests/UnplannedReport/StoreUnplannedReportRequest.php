<?php

namespace App\Http\Requests\UnplannedReport;

use App\Models\UnplannedReportCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUnplannedReportRequest extends FormRequest
{
    protected function isBreakdownCategory(): bool
    {
        return UnplannedReportCategory::query()
            ->whereKey($this->input('unplanned_report_category_id'))
            ->where('code', 'BREAKDOWN')
            ->exists();
    }

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('store_unplannedreport');
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $isBreakdown = $this->isBreakdownCategory();

        return [
            // Unplanned Report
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

            'mark_as_completed' => [
                'required',
                'boolean',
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

            'shift_id' => [
                'required',
                'integer',
                'exists:shifts,id',
            ],

            'activity_date' => [
                'required',
                'date',
            ],

            'cause' => [
                'nullable',
                'string',
            ],

            'action_taken' => [
                'required',
                'string',
            ],

            'notes' => [
                'nullable',
                'string',
            ],

            'technician_ids' => [
                'required',
                'array',
            ],

            'technician_ids.*' => [
                'integer',
                'distinct',
                'exists:users,id',
            ],

            // Images
            'images' => [
                'nullable',
                'array',
                'max:4'
            ],

            'images.*' => [
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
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

    /**
     * Custom validation messages.
     */
    public function messages(): array
    {
        return [
            // Unplanned Report
            'title.required' => 'Unplanned report title is required.',
            'title.max' => 'Unplanned report title may not exceed 255 characters.',

            'unplanned_report_category_id.required' => 'Category is required.',
            'unplanned_report_category_id.exists' => 'Selected category is invalid.',

            'unplanned_report_priority_id.required' => 'Priority is required.',
            'unplanned_report_priority_id.exists' => 'Selected priority is invalid.',

            'mark_as_completed.required' => 'Completion status is required.',
            'mark_as_completed.boolean' => 'Completion status must be true or false.',

            'department_id.exists' => 'Selected department is invalid.',
            'work_center_id.exists' => 'Selected work center is invalid.',
            'equipment_id.exists' => 'Selected equipment is invalid.',
            'functional_location_id.exists' => 'Selected functional location is invalid.',

            // Activity
            'shift_id.required' => 'Shift is required.',
            'shift_id.exists' => 'Selected shift is invalid.',

            'activity_date.required' => 'Activity date is required.',
            'activity_date.date' => 'Activity date must be a valid date.',

            'action_taken.required' => 'Action taken is required.',
            'action_taken.string' => 'Action taken must be a valid text.',

            'technician_ids.required' => 'At least one technician is required.',
            'technician_ids.array' => 'Technicians must be submitted as an array.',

            'technician_ids.*.integer' => 'Technician ID must be a valid integer.',
            'technician_ids.*.distinct' => 'Technicians cannot be duplicated.',
            'technician_ids.*.exists' => 'Selected technician is invalid.',

            // Images
            'images.array' => 'Images must be submitted as an array.',
            'images.*.image' => 'Each uploaded file must be an image.',
            'images.*.mimes' => 'Images must be JPG, JPEG, PNG, or WEBP.',
            'images.*.max' => 'Each image may not exceed 5 MB.',
        ];
    }

    /**
     * Custom attribute names.
     */
    public function attributes(): array
    {
        return [
            'title' => 'unplanned report title',
            'description' => 'description',
            'unplanned_report_category_id' => 'category',
            'unplanned_report_priority_id' => 'priority',
            'mark_as_completed' => 'completion status',

            'department_id' => 'department',
            'work_center_id' => 'work center',
            'equipment_id' => 'equipment',
            'functional_location_id' => 'functional location',

            'shift_id' => 'shift',
            'activity_date' => 'activity date',
            'cause' => 'cause',
            'action_taken' => 'action taken',
            'notes' => 'notes',

            'technician_ids' => 'technicians',
            'technician_ids.*' => 'technician',

            'images' => 'images',
            'images.*' => 'image',

            'unplanned_report_section_id' => 'section',
            'unplanned_report_failure_cause_id' => 'failure cause',
            'unplanned_report_equipment_type_id' => 'equipment type',
            'machine_id' => 'machine',
        ];
    }
}
