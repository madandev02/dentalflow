<?php

namespace App\Policies;

use App\Models\Appointment;
use App\Models\User;

class AppointmentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin() || $user->isStaff() || $user->isDentist();
    }

    public function view(User $user, Appointment $appointment): bool
    {
        return $this->viewAny($user) || $user->id === $appointment->dentist?->user_id;
    }

    public function create(User $user): bool
    {
        return $user->isAdmin() || $user->isStaff();
    }

    public function update(User $user, Appointment $appointment): bool
    {
        return $this->create($user);
    }

    public function delete(User $user, Appointment $appointment): bool
    {
        return $user->isAdmin() || $user->isStaff();
    }
}