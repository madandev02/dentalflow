<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'amount' => $this->amount,
            'payment_method' => $this->payment_method,
            'status' => $this->status?->value ?? $this->status,
            'paid_at' => $this->paid_at,
            'reference' => $this->reference,
            'notes' => $this->notes,
            'patient' => new PatientResource($this->whenLoaded('patient')),
            'appointment' => $this->whenLoaded('appointment', fn () => [
                'id' => $this->appointment->id,
                'scheduled_at' => $this->appointment->scheduled_at,
                'status' => $this->appointment->status?->value ?? $this->appointment->status,
            ]),
            'treatment' => $this->whenLoaded('treatment', fn () => [
                'id' => $this->treatment->id,
                'name' => $this->treatment->name,
                'status' => $this->treatment->status?->value ?? $this->treatment->status,
            ]),
        ];
    }
}
