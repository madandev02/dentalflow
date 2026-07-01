<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DentistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $dentistId = $this->route('dentist')?->id;

        return [
            'user_id' => ['nullable', 'integer', Rule::exists('users', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('dentists', 'email')->ignore($dentistId)],
            'phone' => ['nullable', 'string', 'max:50'],
            'specialty' => ['required', 'string', 'max:255'],
            'license_number' => ['required', 'string', 'max:100', Rule::unique('dentists', 'license_number')->ignore($dentistId)],
            'working_schedule' => ['nullable', 'array'],
            'active' => ['nullable', 'boolean'],
        ];
    }
}