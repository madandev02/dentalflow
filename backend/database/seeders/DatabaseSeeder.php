<?php

namespace Database\Seeders;

use App\Enums\AppointmentStatus;
use App\Enums\PaymentStatus;
use App\Enums\TreatmentStatus;
use App\Models\Appointment;
use App\Models\Dentist;
use App\Models\MedicalRecord;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\Treatment;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (User::query()->where('email', 'admin@dentalflow.test')->exists()) {
            $this->seedMissingPayments();

            return;
        }

        $dentistUser = User::create([
            'name' => 'Dr. Sofia Alvarez',
            'email' => 'sofia.alvarez@dentalflow.test',
            'phone' => '+1 555 0102',
            'role' => 'dentist',
            'password' => Hash::make('Password123!'),
        ]);

        $staff = User::create([
            'name' => 'Front Desk',
            'email' => 'staff@dentalflow.test',
            'phone' => '+1 555 0101',
            'role' => 'staff',
            'password' => Hash::make('Password123!'),
        ]);

        User::create([
            'name' => 'Clinic Admin',
            'email' => 'admin@dentalflow.test',
            'phone' => '+1 555 0100',
            'role' => 'admin',
            'password' => Hash::make('Password123!'),
        ]);

        $dentist = Dentist::create([
            'user_id' => $dentistUser->id,
            'name' => 'Dr. Sofia Alvarez',
            'email' => 'sofia.alvarez@dentalflow.test',
            'phone' => '+1 555 0102',
            'specialty' => 'Orthodontics',
            'license_number' => 'DENT-' . Str::upper(Str::random(8)),
            'working_schedule' => [
                'monday' => ['09:00', '17:00'],
                'tuesday' => ['09:00', '17:00'],
                'wednesday' => ['10:00', '18:00'],
                'thursday' => ['09:00', '17:00'],
                'friday' => ['09:00', '15:00'],
            ],
            'active' => true,
        ]);

        $patients = collect([
            ['name' => 'Mariana Costa', 'email' => 'mariana.costa@example.test', 'phone' => '+1 555 0201', 'document_id' => 'P-12001'],
            ['name' => 'Daniel Reed', 'email' => 'daniel.reed@example.test', 'phone' => '+1 555 0202', 'document_id' => 'P-12002'],
            ['name' => 'Lucia Torres', 'email' => 'lucia.torres@example.test', 'phone' => '+1 555 0203', 'document_id' => 'P-12003'],
            ['name' => 'Paulo Mendes', 'email' => 'paulo.mendes@example.test', 'phone' => '+1 555 0204', 'document_id' => 'P-12004'],
            ['name' => 'Gabriela Silva', 'email' => 'gabriela.silva@example.test', 'phone' => '+1 555 0205', 'document_id' => 'P-12005'],
        ])->map(function (array $patientData, int $index) {
            return Patient::create([
                ...$patientData,
                'birth_date' => Carbon::now()->subYears(28 + $index)->toDateString(),
                'gender' => $index % 2 === 0 ? 'female' : 'male',
                'address' => '10' . ($index + 1) . ' Clinic Avenue, Suite ' . ($index + 1),
                'emergency_contact_name' => 'Emergency Contact ' . ($index + 1),
                'emergency_contact_phone' => '+1 555 03' . str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT),
                'medical_conditions' => $index === 2 ? 'Seasonal allergies' : null,
                'allergies' => $index === 1 ? 'Penicillin' : null,
                'notes' => 'Initial intake completed during clinic opening week.',
                'last_visit_at' => Carbon::now()->subDays($index * 3 + 1),
            ]);
        });

        $treatments = collect([
            ['name' => 'Initial Orthodontic Evaluation', 'category' => 'Consultation', 'status' => TreatmentStatus::InProgress],
            ['name' => 'Composite Restoration', 'category' => 'Restorative', 'status' => TreatmentStatus::Pending],
            ['name' => 'Whitening Session', 'category' => 'Cosmetic', 'status' => TreatmentStatus::Completed],
            ['name' => 'Periodontal Maintenance', 'category' => 'Preventive', 'status' => TreatmentStatus::InProgress],
            ['name' => 'Root Canal Follow-up', 'category' => 'Endodontics', 'status' => TreatmentStatus::Pending],
        ])->map(function (array $treatmentData, int $index) use ($patients, $dentist) {
            return Treatment::create([
                'patient_id' => $patients[$index % $patients->count()]->id,
                'dentist_id' => $dentist->id,
                'name' => $treatmentData['name'],
                'category' => $treatmentData['category'],
                'status' => $treatmentData['status'],
                'estimated_cost' => 120 + ($index * 60),
                'actual_cost' => $treatmentData['status'] === TreatmentStatus::Completed ? 150 + ($index * 60) : null,
                'starts_at' => Carbon::now()->subDays($index + 2),
                'completed_at' => $treatmentData['status'] === TreatmentStatus::Completed ? Carbon::now()->subDay() : null,
                'notes' => 'Seeded treatment for portfolio demo data.',
            ]);
        });

        $appointments = collect([
            ['status' => AppointmentStatus::Scheduled, 'days' => 1],
            ['status' => AppointmentStatus::Confirmed, 'days' => 2],
            ['status' => AppointmentStatus::Completed, 'days' => -1],
            ['status' => AppointmentStatus::Missed, 'days' => -2],
            ['status' => AppointmentStatus::Cancelled, 'days' => 3],
            ['status' => AppointmentStatus::Scheduled, 'days' => 4],
        ])->map(function (array $appointmentData, int $index) use ($patients, $dentist, $treatments) {
            return Appointment::create([
                'patient_id' => $patients[$index % $patients->count()]->id,
                'dentist_id' => $dentist->id,
                'treatment_id' => $treatments[$index % $treatments->count()]->id,
                'scheduled_at' => Carbon::now()->addDays($appointmentData['days'])->setHour(9 + ($index % 4))->setMinute(0),
                'duration_minutes' => 45,
                'status' => $appointmentData['status'],
                'reason' => 'Routine clinical workflow appointment',
                'notes' => 'Automatically seeded from the demo dataset.',
                'checked_in_at' => $appointmentData['status'] === AppointmentStatus::Completed ? Carbon::now()->subDay()->setHour(8)->setMinute(50) : null,
                'completed_at' => $appointmentData['status'] === AppointmentStatus::Completed ? Carbon::now()->subDay()->setHour(9)->setMinute(35) : null,
            ]);
        });

        MedicalRecord::create([
            'patient_id' => $patients[0]->id,
            'dentist_id' => $dentist->id,
            'appointment_id' => $appointments[2]->id,
            'treatment_id' => $treatments[2]->id,
            'recorded_at' => Carbon::now()->subDay(),
            'diagnosis' => 'Routine preventive follow-up with mild enamel wear.',
            'clinical_notes' => 'Patient responded well to treatment plan and follow-up guidance.',
            'prescription' => 'Fluoride rinse once daily for 14 days.',
            'attachments' => [
                ['name' => 'bitewing-xray.jpg', 'type' => 'image/jpeg'],
            ],
        ]);

        MedicalRecord::create([
            'patient_id' => $patients[1]->id,
            'dentist_id' => $dentist->id,
            'appointment_id' => $appointments[1]->id,
            'treatment_id' => $treatments[1]->id,
            'recorded_at' => Carbon::now()->subHours(10),
            'diagnosis' => 'Composite restoration review and sensitivity assessment.',
            'clinical_notes' => 'No complications during review. Continue monitoring at next visit.',
            'prescription' => 'Ibuprofen 400mg as needed after meals.',
            'attachments' => [
                ['name' => 'chart-notes.pdf', 'type' => 'application/pdf'],
            ],
        ]);

        $this->seedPayments($patients, $appointments, $treatments);
    }

    private function seedMissingPayments(): void
    {
        if (Payment::query()->exists()) {
            $this->seedCurrentMonthPayment();

            return;
        }

        $patients = Patient::query()->orderBy('id')->get();
        $appointments = Appointment::query()->orderBy('id')->get();
        $treatments = Treatment::query()->orderBy('id')->get();

        if ($patients->count() < 5 || $appointments->count() < 6 || $treatments->count() < 5) {
            return;
        }

        $this->seedPayments($patients, $appointments, $treatments);
        $this->seedCurrentMonthPayment();
    }

    private function seedCurrentMonthPayment(): void
    {
        if (Payment::query()->where('status', PaymentStatus::Paid)->where('paid_at', '>=', Carbon::now()->startOfMonth())->exists()) {
            return;
        }

        $patients = Patient::query()->orderBy('id')->get();
        $appointments = Appointment::query()->orderBy('id')->get();
        $treatments = Treatment::query()->orderBy('id')->get();

        if ($patients->isEmpty() || $appointments->isEmpty() || $treatments->isEmpty()) {
            return;
        }

        Payment::create([
            'patient_id' => $patients[2]->id ?? $patients[0]->id,
            'appointment_id' => $appointments[2]->id ?? $appointments[0]->id,
            'treatment_id' => $treatments[2]->id ?? $treatments[0]->id,
            'amount' => 95,
            'payment_method' => 'cash',
            'status' => PaymentStatus::Paid,
            'paid_at' => Carbon::now()->startOfMonth()->addDay()->setHour(9)->setMinute(15),
            'reference' => 'PMT-' . Str::upper(Str::random(8)),
            'notes' => 'Current-month payment added to keep dashboard revenue representative.',
        ]);
    }

    private function seedPayments($patients, $appointments, $treatments): void
    {
        if (Payment::query()->exists()) {
            return;
        }

        Payment::create([
            'patient_id' => $patients[0]->id,
            'appointment_id' => $appointments[2]->id,
            'treatment_id' => $treatments[2]->id,
            'amount' => 210,
            'payment_method' => 'card',
            'status' => PaymentStatus::Paid,
            'paid_at' => Carbon::now()->subDay()->setHour(9)->setMinute(40),
            'reference' => 'PMT-' . Str::upper(Str::random(8)),
            'notes' => 'Paid at reception after treatment completion.',
        ]);

        Payment::create([
            'patient_id' => $patients[1]->id,
            'appointment_id' => $appointments[1]->id,
            'treatment_id' => $treatments[1]->id,
            'amount' => 180,
            'payment_method' => 'bank_transfer',
            'status' => PaymentStatus::Pending,
            'paid_at' => null,
            'reference' => 'PMT-' . Str::upper(Str::random(8)),
            'notes' => 'Pending transfer confirmation from insurer.',
        ]);

        Payment::create([
            'patient_id' => $patients[4]->id,
            'appointment_id' => $appointments[4]->id,
            'treatment_id' => $treatments[4]->id,
            'amount' => 260,
            'payment_method' => 'cash',
            'status' => PaymentStatus::Paid,
            'paid_at' => Carbon::now()->subDays(3)->setHour(14)->setMinute(20),
            'reference' => 'PMT-' . Str::upper(Str::random(8)),
            'notes' => 'Payment registered after cancellation fee settlement.',
        ]);
    }
}
