<?php

namespace App\Services;

use App\Models\Dentist;

class DentistService extends BaseCrudService
{
    protected string $modelClass = Dentist::class;

    protected array $with = ['user', 'appointments.patient', 'treatments.patient'];

    protected array $searchable = ['name', 'email', 'phone', 'specialty'];

    protected array $sortable = ['name', 'specialty', 'created_at'];
}