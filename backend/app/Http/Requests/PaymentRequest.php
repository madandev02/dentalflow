<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $paymentId = $this->route('payment')?->id;

        return [
            'patient_id' => ['required', 'integer', Rule::exists('patients', 'id')],
            'appointment_id' => ['nullable', 'integer', Rule::exists('appointments', 'id')],
            'treatment_id' => ['nullable', 'integer', Rule::exists('treatments', 'id')],
            'amount' => ['required', 'numeric', 'min:0'],
            'payment_method' => ['required', 'string', 'max:50'],
            'status' => ['nullable', Rule::in(['pending', 'paid', 'cancelled'])],
            'paid_at' => ['nullable', 'date'],
            'reference' => ['nullable', 'string', 'max:100', Rule::unique('payments', 'reference')->ignore($paymentId)],
            'notes' => ['nullable', 'string'],
        ];
    }
}
