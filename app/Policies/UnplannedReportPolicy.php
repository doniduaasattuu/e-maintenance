<?php

namespace App\Policies;

use App\Models\User;
use App\Models\UnplannedReport;
use Illuminate\Auth\Access\Response;

class UnplannedReportPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('index_unplannedreport');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->hasPermissionTo('show_unplannedreport');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo('create_unplannedreport');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->hasPermissionTo('update_unplannedreport');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->hasPermissionTo('delete_unplannedreport');
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->hasPermissionTo('restore_unplannedreport');
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, UnplannedReport $unplannedReport): bool
    {
        return $user->hasPermissionTo('delete_unplannedreport');
    }
}
