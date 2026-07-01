<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\TreatmentStatus;
use App\Models\Appointment;
use App\Models\Treatment;

class NotificationService
{
    public function index(): array
    {
        $items = collect();

        Appointment::query()
            ->with(['patient:id,name', 'dentist:id,name'])
            ->whereIn('status', [AppointmentStatus::Scheduled, AppointmentStatus::Confirmed, AppointmentStatus::Cancelled, AppointmentStatus::Missed])
            ->latest('scheduled_at')
            ->limit(8)
            ->get()
            ->each(function (Appointment $appointment) use (&$items): void {
                $status = $appointment->status?->value ?? $appointment->status;

                $items->push([
                    'id' => 'appointment-' . $appointment->id,
                    'type' => 'appointment',
                    'level' => in_array($status, ['cancelled', 'missed'], true) ? 'warning' : 'info',
                    'title' => ucfirst(str_replace('_', ' ', $status)) . ' appointment',
                    'message' => sprintf('%s with %s is scheduled for %s.', $appointment->patient?->name ?? 'Patient', $appointment->dentist?->name ?? 'Dentist', $appointment->scheduled_at?->format('M j, Y g:i A')),
                    'created_at' => $appointment->updated_at,
                ]);
            });

        Treatment::query()
            ->with(['patient:id,name', 'dentist:id,name'])
            ->where('status', TreatmentStatus::InProgress)
            ->latest('updated_at')
            ->limit(5)
            ->get()
            ->each(function (Treatment $treatment) use (&$items): void {
                $items->push([
                    'id' => 'treatment-' . $treatment->id,
                    'type' => 'treatment',
                    'level' => 'success',
                    'title' => 'Treatment in progress',
                    'message' => sprintf('%s is being tracked for %s.', $treatment->name, $treatment->patient?->name ?? 'a patient'),
                    'created_at' => $treatment->updated_at,
                ]);
            });

        return $items->sortByDesc('created_at')->values()->all();
    }
}