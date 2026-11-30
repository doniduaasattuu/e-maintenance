<?php

namespace App\Policies;

use App\Models\User;
use App\Models\UnplannedReport;

class UnplannedReportPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->can('index_unplannedreport');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->hasAnyPermission('show_unplannedreport');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->can('create_unplannedreport');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->can('update_unplannedreport') || $user->id === $unplannedReport->reported_by;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->can('delete_unplannedreport') || $user->id === $unplannedReport->reported_by;
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->can('restore_unplannedreport');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->can('delete_unplannedreport') || $user->id === $unplannedReport->reported_by;
    }
}
