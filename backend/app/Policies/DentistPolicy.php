<?php

namespace App\Policies;

use App\Models\Dentist;
use App\Models\User;

class DentistPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin() || $user->isStaff();
    }

    public function view(User $user, Dentist $dentist): bool
    {
        return $this->viewAny($user) || $user->id === $dentist->user_id;
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Dentist $dentist): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Dentist $dentist): bool
    {
        return $user->isAdmin();
    }
}