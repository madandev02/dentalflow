<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_id' => ['required', 'integer', Rule::exists('patients', 'id')],
            'dentist_id' => ['required', 'integer', Rule::exists('dentists', 'id')],
            'treatment_id' => ['nullable', 'integer', Rule::exists('treatments', 'id')],
            'scheduled_at' => ['required', 'date'],
            'duration_minutes' => ['required', 'integer', 'min:15', 'max:240'],
            'status' => ['nullable', Rule::in(['scheduled', 'confirmed', 'completed', 'cancelled', 'missed'])],
            'reason' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
            'checked_in_at' => ['nullable', 'date'],
            'completed_at' => ['nullable', 'date'],
        ];
    }
}