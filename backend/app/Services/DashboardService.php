<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\PaymentStatus;
use App\Enums\TreatmentStatus;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\Treatment;
use Carbon\Carbon;

class DashboardService
{
    public function summary(): array
    {
        $currentMonth = Carbon::now()->startOfMonth();
        $startOfWeek = Carbon::now()->startOfWeek();
        $todaySchedule = Appointment::query()
            ->with(['patient:id,name', 'dentist:id,name', 'treatment:id,name'])
            ->whereBetween('scheduled_at', [Carbon::today()->startOfDay(), Carbon::today()->endOfDay()])
            ->orderBy('scheduled_at')
            ->limit(8)
            ->get(['id', 'patient_id', 'dentist_id', 'treatment_id', 'scheduled_at', 'status', 'reason']);

        if ($todaySchedule->isEmpty()) {
            $todaySchedule = Appointment::query()
                ->with(['patient:id,name', 'dentist:id,name', 'treatment:id,name'])
                ->where('scheduled_at', '>=', now())
                ->orderBy('scheduled_at')
                ->limit(8)
                ->get(['id', 'patient_id', 'dentist_id', 'treatment_id', 'scheduled_at', 'status', 'reason']);
        }

        return [
            'stats' => [
                ['label' => "Today's appointments", 'value' => Appointment::query()->whereDate('scheduled_at', Carbon::today())->count()],
                ['label' => 'Appointments this week', 'value' => Appointment::query()->whereBetween('scheduled_at', [$startOfWeek, Carbon::now()->endOfWeek()])->count()],
                ['label' => 'Patients this month', 'value' => Patient::query()->where('created_at', '>=', $currentMonth)->count()],
                ['label' => 'Active patients', 'value' => Patient::query()->where('status', 'active')->count()],
                ['label' => 'Treatments in progress', 'value' => Treatment::query()->where('status', TreatmentStatus::InProgress)->count()],
                ['label' => 'Upcoming appointments', 'value' => Appointment::query()->whereIn('status', [AppointmentStatus::Scheduled, AppointmentStatus::Confirmed])->where('scheduled_at', '>=', now())->count()],
                ['label' => 'Cancelled appointments', 'value' => Appointment::query()->where('status', AppointmentStatus::Cancelled)->count()],
                ['label' => 'Monthly revenue', 'value' => (float) Payment::query()->where('status', PaymentStatus::Paid)->where('paid_at', '>=', $currentMonth)->sum('amount')],
            ],
            'today_schedule' => $todaySchedule,
            'recent_patients' => Patient::query()->latest('updated_at')->limit(5)->get(['id', 'name', 'phone', 'last_visit_at']),
            'recent_appointments' => Appointment::query()->with(['patient:id,name', 'dentist:id,name'])->latest('scheduled_at')->limit(5)->get(),
            'recent_treatments' => Treatment::query()->with(['patient:id,name', 'dentist:id,name'])->latest('updated_at')->limit(5)->get(),
            'recent_payments' => Payment::query()->with(['patient:id,name', 'treatment:id,name'])->latest('paid_at')->limit(5)->get(['id', 'patient_id', 'treatment_id', 'amount', 'payment_method', 'status', 'paid_at', 'reference']),
        ];
    }
}
