<?php

namespace App\Http\Requests\UnplannedReportActivity;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUnplannedReportActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'activity_date' => ['required', 'date'],
            'shift_id' => ['required', 'integer', 'exists:shifts,id'],
            'cause' => ['nullable', 'string'],
            'action_taken' => ['required', 'string'],
            'notes' => ['nullable', 'string'],

            'technician_ids' => ['required', 'array', 'min:1'],
            'technician_ids.*' => [
                'required',
                'integer',
                'distinct',
                'exists:users,id',
            ],

            'images' => ['nullable', 'array'],
            'images.*' => [
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],

            'mark_as_completed' => ['required', 'boolean'],
            'mode' => ['required', 'string', 'in:create,edit']
        ];
    }

    public function messages(): array
    {
        return [
            'activity_date.required' => 'The activity date field is required.',
            'activity_date.date' => 'The activity date must be a valid date.',
            'shift_id.required' => 'The shift field is required.',
            'shift_id.exists' => 'The selected shift is invalid.',
            'action_taken.required' => 'The action taken field is required.',
            'technician_ids.required' => 'At least one technician is required.',
            'technician_ids.min' => 'At least one technician must be selected.',
            'technician_ids.*.distinct' => 'A technician cannot be selected more than once.',
            'technician_ids.*.exists' => 'One or more selected technicians are invalid.',
            'images.*.image' => 'Each uploaded file must be an image.',
            'images.*.mimes' => 'Images must be JPG, JPEG, PNG, or WEBP.',
            'images.*.max' => 'Each image must not exceed 5 MB.',
            'mark_as_completed.required' => 'The completion status field is required.',
            'mark_as_completed.boolean' => 'The completion status must be true or false.',
        ];
    }

    public function attributes(): array
    {
        return [
            'activity_date' => 'activity date',
            'shift_id' => 'shift',
            'action_taken' => 'action taken',
            'technician_ids' => 'technicians',
            'technician_ids.*' => 'technician',
            'images.*' => 'image',
            'mark_as_completed' => 'completion status',
        ];
    }
}
