<?php

namespace App\Http\Requests\UnplannedReportActivity;

use Illuminate\Foundation\Http\FormRequest;

class StoreUnplannedReportActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('store_unplannedreportactivity');
    }

    public function rules(): array
    {
        return [
            'activity_date' => [
                'required',
                'date',
            ],

            'shift_id' => [
                'required',
                'integer',
                'exists:shifts,id',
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
                'min:1',
            ],

            'technician_ids.*' => [
                'required',
                'integer',
                'distinct',
                'exists:users,id',
            ],

            'images' => [
                'nullable',
                'array',
                'max:5',
            ],

            'images.*' => [
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],

            'mark_as_completed' => [
                'required',
                'boolean',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'activity_date.required' => 'Activity date is required.',
            'activity_date.date' => 'Activity date is invalid.',

            'shift_id.required' => 'Shift is required.',
            'shift_id.integer' => 'Shift is invalid.',
            'shift_id.exists' => 'Selected shift does not exist.',

            'action_taken.required' => 'Action taken is required.',
            'action_taken.string' => 'Action taken must be a string.',

            'technician_ids.required' => 'At least one technician is required.',
            'technician_ids.array' => 'Technicians must be an array.',
            'technician_ids.min' => 'Select at least one technician.',

            'technician_ids.*.required' => 'Technician is required.',
            'technician_ids.*.integer' => 'Technician is invalid.',
            'technician_ids.*.distinct' => 'Technician cannot be duplicated.',
            'technician_ids.*.exists' => 'Selected technician does not exist.',

            'images.array' => 'Images must be an array.',
            'images.max' => 'You may upload a maximum of 5 images.',
            'images.*.image' => 'Each file must be an image.',
            'images.*.mimes' => 'Images must be JPG, JPEG, PNG, or WEBP.',
            'images.*.max' => 'Each image may not exceed 5 MB.',

            'mark_as_completed.required' => 'Completion status is required.',
            'mark_as_completed.boolean' => 'Completion status is invalid.',
        ];
    }

    public function attributes(): array
    {
        return [
            'activity_date' => 'activity date',
            'shift_id' => 'shift',
            'cause' => 'cause',
            'action_taken' => 'action taken',
            'notes' => 'notes',
            'technician_ids' => 'technicians',
            'technician_ids.*' => 'technician',
            'images' => 'images',
            'images.*' => 'image',
            'mark_as_completed' => 'completion status',
        ];
    }
}
