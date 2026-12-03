<?php

namespace App\Policies;

use App\Models\UnplannedReportActivity;
use App\Models\User;

class UnplannedReportActivityPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return false;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, UnplannedReportActivity $unplannedReportActivity): bool
    {
        return false;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return false;
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, UnplannedReportActivity $unplannedReportActivity): bool
    {
        return $user->can('update_unplannedreportactivity')
            || $unplannedReportActivity->technicians()
            ->where('users.id', $user->id)
            ->exists();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, UnplannedReportActivity $unplannedReportActivity): bool
    {
        return false;
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, UnplannedReportActivity $unplannedReportActivity): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, UnplannedReportActivity $unplannedReportActivity): bool
    {
        return false;
    }
}
