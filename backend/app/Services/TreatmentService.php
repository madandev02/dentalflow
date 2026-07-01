<?php

namespace App\Services;

use App\Models\Treatment;

class TreatmentService extends BaseCrudService
{
    protected string $modelClass = Treatment::class;

    protected array $with = ['patient', 'dentist'];

    protected array $searchable = ['name', 'category', 'notes', 'status'];

    protected array $sortable = ['name', 'status', 'created_at'];
}