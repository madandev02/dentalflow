<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MedicalRecordResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'recorded_at' => $this->recorded_at,
            'diagnosis' => $this->diagnosis,
            'clinical_notes' => $this->clinical_notes,
            'prescription' => $this->prescription,
            'attachments' => $this->attachments,
            'patient' => new PatientResource($this->whenLoaded('patient')),
            'dentist' => new DentistResource($this->whenLoaded('dentist')),
        ];
    }
}