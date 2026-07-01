<?php

namespace App\Services;

use App\Models\Appointment;

class AppointmentService extends BaseCrudService
{
    protected string $modelClass = Appointment::class;

    protected array $with = ['patient', 'dentist', 'treatment'];

    protected array $searchable = ['reason', 'notes', 'status'];

    protected array $sortable = ['scheduled_at', 'status', 'created_at'];
}