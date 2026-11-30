<?php

namespace App\Http\Requests\UnplannedReportActivity;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUnplannedReportActivityRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'shift_id' => [
                'sometimes',
                'required',
                'integer',
                'exists:shifts,id',
            ],

            'activity_date' => [
                'sometimes',
                'required',
                'date',
            ],

            'cause' => [
                'sometimes',
                'nullable',
                'string',
            ],

            'action_taken' => [
                'sometimes',
                'required',
                'string',
            ],

            'notes' => [
                'sometimes',
                'nullable',
                'string',
            ],

            'technician_ids' => [
                'sometimes',
                'nullable',
                'array',
            ],

            'technician_ids.*' => [
                'required',
                'integer',
                'distinct',
                'exists:users,id',
            ],
        ];
    }

    /**
     * Get custom validation messages.
     */
    public function messages(): array
    {
        return [
            'shift_id.required' => 'Please select a shift.',
            'shift_id.exists' => 'Selected shift is invalid.',

            'activity_date.required' => 'Activity date is required.',
            'activity_date.date' => 'Activity date must be a valid date.',

            'action_taken.required' => 'Action taken is required.',

            'technician_ids.array' => 'Technicians must be submitted as an array.',
            'technician_ids.*.exists' => 'One or more selected technicians are invalid.',
            'technician_ids.*.distinct' => 'Duplicate technicians are not allowed.',
        ];
    }

    /**
     * Get custom attribute names for validator errors.
     */
    public function attributes(): array
    {
        return [
            'shift_id' => 'shift',
            'activity_date' => 'activity date',
            'cause' => 'cause',
            'action_taken' => 'action taken',
            'notes' => 'notes',
            'technician_ids' => 'technicians',
            'technician_ids.*' => 'technician',
        ];
    }
}
