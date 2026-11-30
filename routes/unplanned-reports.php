<?php

use App\Http\Controllers\UnplannedReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {

    Route::post(
        'unplanned-reports/{unplannedReport}/activities',
        [UnplannedReportController::class, 'addActivity'],
    )->name('unplanned-reports.activities.store');

    Route::resource('unplanned-reports', UnplannedReportController::class);
});
