<?php

namespace App\Policies;

use App\Models\Treatment;
use App\Models\User;

class TreatmentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin() || $user->isStaff() || $user->isDentist();
    }

    public function view(User $user, Treatment $treatment): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->isAdmin() || $user->isStaff() || $user->isDentist();
    }

    public function update(User $user, Treatment $treatment): bool
    {
        return $this->create($user);
    }

    public function delete(User $user, Treatment $treatment): bool
    {
        return $user->isAdmin();
    }
}