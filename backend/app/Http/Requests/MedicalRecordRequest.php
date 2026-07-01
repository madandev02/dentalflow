<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MedicalRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_id' => ['required', 'integer', Rule::exists('patients', 'id')],
            'appointment_id' => ['nullable', 'integer', Rule::exists('appointments', 'id')],
            'treatment_id' => ['nullable', 'integer', Rule::exists('treatments', 'id')],
            'dentist_id' => ['nullable', 'integer', Rule::exists('dentists', 'id')],
            'recorded_at' => ['required', 'date'],
            'diagnosis' => ['required', 'string'],
            'clinical_notes' => ['nullable', 'string'],
            'prescription' => ['nullable', 'string'],
            'attachments' => ['nullable', 'array'],
        ];
    }
}