<?php

namespace App\Http\Requests\UnplannedReport;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUnplannedReportRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'title' => [
                'sometimes',
                'required',
                'string',
                'max:255',
            ],

            'description' => [
                'sometimes',
                'nullable',
                'string',
            ],

            'unplanned_report_category_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:unplanned_report_categories,id',
            ],

            'unplanned_report_priority_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:unplanned_report_priorities,id',
            ],

            'department_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:departments,id',
            ],

            'work_center_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:work_centers,id',
            ],

            'equipment_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:equipments,id',
            ],

            'functional_location_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:functional_locations,id',
            ],
        ];
    }

    /**
     * Get custom validation messages.
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Unplanned report title is required.',
            'title.max' => 'Unplanned report title may not exceed 255 characters.',

            'unplanned_report_category_id.exists' => 'Selected category is invalid.',
            'unplanned_report_priority_id.exists' => 'Selected priority is invalid.',
            'department_id.exists' => 'Selected department is invalid.',
            'work_center_id.exists' => 'Selected work center is invalid.',
            'equipment_id.exists' => 'Selected equipment is invalid.',
            'functional_location_id.exists' => 'Selected functional location is invalid.',
        ];
    }

    /**
     * Get custom attribute names for validator errors.
     */
    public function attributes(): array
    {
        return [
            'title' => 'unplanned report title',
            'description' => 'description',
            'unplanned_report_category_id' => 'category',
            'unplanned_report_priority_id' => 'priority',
            'department_id' => 'department',
            'work_center_id' => 'work center',
            'equipment_id' => 'equipment',
            'functional_location_id' => 'functional location',
        ];
    }
}
