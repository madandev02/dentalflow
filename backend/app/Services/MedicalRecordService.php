<?php

namespace App\Services;

use App\Models\MedicalRecord;

class MedicalRecordService extends BaseCrudService
{
    protected string $modelClass = MedicalRecord::class;

    protected array $with = ['patient', 'dentist', 'appointment', 'treatment'];

    protected array $searchable = ['diagnosis', 'clinical_notes', 'prescription'];

    protected array $sortable = ['recorded_at', 'created_at'];
}