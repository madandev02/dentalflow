<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TreatmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'status' => $this->status?->value ?? $this->status,
            'estimated_cost' => $this->estimated_cost,
            'actual_cost' => $this->actual_cost,
            'starts_at' => $this->starts_at,
            'completed_at' => $this->completed_at,
            'notes' => $this->notes,
            'patient' => new PatientResource($this->whenLoaded('patient')),
            'dentist' => new DentistResource($this->whenLoaded('dentist')),
        ];
    }
}