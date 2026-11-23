<?php

namespace App\Http\Requests\WorkOrder;

use Illuminate\Foundation\Http\FormRequest;

class StoreWorkOrderRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // return $this->user()->hasAnyPermission(['store_workorder']);
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'work_order_priority_id' => ['nullable', 'integer', 'exists:work_order_priorities,id'],
            'department_id' => ['nullable', 'integer', 'exists:departments,id'],
            'work_center_id' => ['nullable', 'integer', 'exists:work_centers,id'],
            'equipment_id' => ['nullable', 'integer', 'exists:equipments,id'],
            'functional_location_id' => ['nullable', 'integer', 'exists:functional_locations,id'],
            'reported_at' => ['nullable', 'date'],
        ];
    }
    public function messages(): array
    {
        return [
            'title.required' => 'Work order title is required.',
            'title.max' => 'Work order title may not exceed 255 characters.',

            'work_order_priority_id.exists' => 'Selected priority is invalid.',
            'department_id.exists' => 'Selected department is invalid.',
            'work_center_id.exists' => 'Selected work center is invalid.',
            'equipment_id.exists' => 'Selected equipment is invalid.',
            'functional_location_id.exists' => 'Selected functional location is invalid.',

            'reported_at.date' => 'Reported date must be a valid date.',
        ];
    }

    /**
     * Get custom attribute names for validator errors.
     */
    public function attributes(): array
    {
        return [
            'title' => 'work order title',
            'description' => 'description',
            'work_order_priority_id' => 'priority',
            'department_id' => 'department',
            'work_center_id' => 'work center',
            'equipment_id' => 'equipment',
            'functional_location_id' => 'functional location',
            'reported_at' => 'reported date',
        ];
    }
}
