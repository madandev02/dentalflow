<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Enums\AppointmentStatus;
use App\Enums\PaymentStatus;
use App\Enums\TreatmentStatus;
use App\Models\Appointment;
use App\Models\Dentist;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\Treatment;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function overview(): array
    {
        $startOfYear = Carbon::now()->startOfYear();

        return [
            'appointments_by_month' => Appointment::query()
                ->selectRaw("to_char(date_trunc('month', scheduled_at), 'YYYY-MM') as month, count(*) as total")
                ->where('scheduled_at', '>=', $startOfYear)
                ->groupBy('month')
                ->orderBy('month')
                ->get(),
            'patient_statistics' => [
                'total' => Patient::query()->count(),
                'active' => Patient::query()->where('status', 'active')->count(),
            ],
            'payment_statistics' => [
                'paid' => Payment::query()->where('status', PaymentStatus::Paid)->count(),
                'pending' => Payment::query()->where('status', PaymentStatus::Pending)->count(),
                'cancelled' => Payment::query()->where('status', PaymentStatus::Cancelled)->count(),
                'revenue_total' => (float) Payment::query()->where('status', PaymentStatus::Paid)->sum('amount'),
            ],
            'payments_by_month' => Payment::query()
                ->selectRaw("to_char(date_trunc('month', paid_at), 'YYYY-MM') as month, sum(amount) as total")
                ->where('status', PaymentStatus::Paid)
                ->whereNotNull('paid_at')
                ->where('paid_at', '>=', $startOfYear)
                ->groupBy('month')
                ->orderBy('month')
                ->get(),
            'treatment_statistics' => [
                'pending' => Treatment::query()->where('status', TreatmentStatus::Pending)->count(),
                'in_progress' => Treatment::query()->where('status', TreatmentStatus::InProgress)->count(),
                'completed' => Treatment::query()->where('status', TreatmentStatus::Completed)->count(),
                'cancelled' => Treatment::query()->where('status', TreatmentStatus::Cancelled)->count(),
            ],
            'treatment_popularity' => Treatment::query()
                ->select('name')
                ->selectRaw('count(*) as total')
                ->groupBy('name')
                ->orderByDesc('total')
                ->limit(5)
                ->get(),
            'dentist_productivity' => Dentist::query()
                ->withCount([
                    'appointments as completed_appointments_count' => fn ($query) => $query->where('status', AppointmentStatus::Completed),
                ])
                ->withCount('treatments')
                ->orderByDesc('completed_appointments_count')
                ->limit(5)
                ->get(['id', 'name', 'specialty', 'active']),
            'appointment_statistics' => [
                'scheduled' => Appointment::query()->where('status', AppointmentStatus::Scheduled)->count(),
                'confirmed' => Appointment::query()->where('status', AppointmentStatus::Confirmed)->count(),
                'completed' => Appointment::query()->where('status', AppointmentStatus::Completed)->count(),
                'cancelled' => Appointment::query()->where('status', AppointmentStatus::Cancelled)->count(),
                'missed' => Appointment::query()->where('status', AppointmentStatus::Missed)->count(),
            ],
        ];
    }
}
