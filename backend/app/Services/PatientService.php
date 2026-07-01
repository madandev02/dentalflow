<?php

namespace App\Services;

use App\Models\Patient;

class PatientService extends BaseCrudService
{
    protected string $modelClass = Patient::class;

    protected array $with = ['appointments.dentist', 'treatments', 'medicalRecords'];

    protected array $searchable = ['name', 'email', 'phone', 'document_id'];

    protected array $sortable = ['name', 'last_visit_at', 'created_at'];
}