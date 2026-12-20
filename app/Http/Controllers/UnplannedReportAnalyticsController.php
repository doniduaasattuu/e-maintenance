<?php

namespace App\Http\Controllers;

use App\Models\UnplannedReport;
use App\Services\UnplannedReportAnalyticsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class UnplannedReportAnalyticsController extends Controller
{
    public function __construct(
        protected UnplannedReportAnalyticsService $analyticsService
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', UnplannedReport::class);

        return Inertia::render('unplanned-report/analytics', [
            'analytics' => $this->analyticsService->getAnalytics($request),

            'filters' => [
                'start_date' => (
                    $request->date('start_date')
                    ?? now()->subYear()->startOfDay()
                )->toDateString(),

                'end_date' => (
                    $request->date('end_date')
                    ?? now()->endOfDay()
                )->toDateString(),
            ],
        ]);
    }
}
