<?php

namespace App\Http\Requests\UnplannedReport;

use Illuminate\Foundation\Http\FormRequest;

class CompleteUnplannedReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'note' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'note.string' => 'The completion note must be a valid text.',
            'note.max' => 'The completion note may not exceed 1000 characters.',
        ];
    }

    public function attributes(): array
    {
        return [
            'note' => 'completion note',
        ];
    }
}
