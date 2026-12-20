<?php

use App\Http\Controllers\UnplannedReportAnalyticsController;
use App\Http\Controllers\UnplannedReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {

    // ADD ACTIVITY
    Route::post(
        'unplanned-reports/{unplannedReport}/activities',
        [UnplannedReportController::class, 'addActivity'],
    )->name('unplanned-reports.activities.store');

    // UPDATE ACTIVITY
    Route::post(
        'unplanned-reports/{unplannedReport}/activities/{unplannedReportActivity}',
        [UnplannedReportController::class, 'updateActivity'],
    )->name('unplanned-reports.activities.update');

    // FORCE DELETE
    Route::delete(
        'unplanned-reports/{unplannedReport}/delete',
        [UnplannedReportController::class, 'forceDelete'],
    )
        ->withTrashed()
        ->name('unplanned-reports.force-delete');

    Route::patch(
        'unplanned-reports/{unplannedReport}/complete',
        [UnplannedReportController::class, 'complete']
    )
        ->name('unplanned-reports.complete');

    Route::get(
        'unplanned-reports/analytics',
        [UnplannedReportAnalyticsController::class, 'index']
    )->name('unplanned-reports.analytics');

    Route::resource('unplanned-reports', UnplannedReportController::class);
});
