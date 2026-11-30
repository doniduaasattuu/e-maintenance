<?php

use App\Http\Controllers\UnplannedReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {

    // ADD ACTIVITY
    Route::post(
        'unplanned-reports/{unplannedReport}/activities',
        [UnplannedReportController::class, 'addActivity'],
    )->name('unplanned-reports.activities.store');

    // FORCE DELETE
    Route::delete(
        'unplanned-reports/{unplannedReport}/delete',
        [UnplannedReportController::class, 'forceDelete'],
    )
        ->withTrashed()
        ->name('unplanned-reports.force-delete');

    Route::resource('unplanned-reports', UnplannedReportController::class);
});
