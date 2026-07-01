<?php

namespace App\Policies;

use App\Models\MedicalRecord;
use App\Models\User;

class MedicalRecordPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin() || $user->isStaff() || $user->isDentist();
    }

    public function view(User $user, MedicalRecord $medicalRecord): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->isAdmin() || $user->isStaff() || $user->isDentist();
    }

    public function update(User $user, MedicalRecord $medicalRecord): bool
    {
        return $this->create($user);
    }

    public function delete(User $user, MedicalRecord $medicalRecord): bool
    {
        return $user->isAdmin();
    }
}