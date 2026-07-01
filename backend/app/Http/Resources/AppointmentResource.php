<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AppointmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'scheduled_at' => $this->scheduled_at,
            'duration_minutes' => $this->duration_minutes,
            'status' => $this->status?->value ?? $this->status,
            'reason' => $this->reason,
            'notes' => $this->notes,
            'patient' => new PatientResource($this->whenLoaded('patient')),
            'dentist' => new DentistResource($this->whenLoaded('dentist')),
            'treatment' => $this->whenLoaded('treatment', fn () => [
                'id' => $this->treatment->id,
                'name' => $this->treatment->name,
                'status' => $this->treatment->status?->value ?? $this->treatment->status,
            ]),
        ];
    }
}