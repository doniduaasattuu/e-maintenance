<?php

namespace App\Http\Controllers;

use App\Http\Requests\UnplannedReport\StoreUnplannedReportRequest;
use App\Http\Resources\DepartmentResource;
use App\Http\Resources\ShiftResource;
use App\Http\Resources\UnplannedReportCategoryResource;
use App\Http\Resources\UnplannedReportPriorityResource;
use App\Http\Resources\UnplannedReportResource;
use App\Http\Resources\UnplannedReportStatusResource;
use App\Http\Resources\UserResource;
use App\Http\Resources\WorkCenterResource;
use App\Models\Department;
use App\Models\Shift;
use App\Models\UnplannedReport;
use App\Models\UnplannedReportCategory;
use App\Models\UnplannedReportPriority;
use App\Models\UnplannedReportStatus;
use App\Models\User;
use App\Models\WorkCenter;
use App\Services\UnplannedReportService;
use App\Traits\HasPerPagePreference;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class UnplannedReportController extends Controller
{
    use HasPerPagePreference;

    public function __construct(
        protected UnplannedReportService $unplannedReportService
    ) {}

    protected $relation = [
        'category',
        'status',
        'priority',
        'department',
        'workCenter',
        'equipment',
        'functionalLocation',
        'reporter',
        'activities',
    ];

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', UnplannedReport::class);

        $perPage = $this->getPerPage($request);

        $unplannedReports = UnplannedReport::with($this->relation)
            ->search($request)
            ->latest('reported_at')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('unplanned-report/index', [
            'unplannedReports' => UnplannedReportResource::collection($unplannedReports),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        Gate::authorize('create', UnplannedReport::class);

        $now = Carbon::now('Asia/Jakarta')->format('H:i');

        $defaultShift = Shift::query()
            ->where('name', '!=', 'Non Shift')
            ->get()
            ->first(function ($shift) use ($now) {
                $start = substr($shift->start_time, 0, 5);
                $end = substr($shift->end_time, 0, 5);

                if ($start < $end) {
                    return $now >= $start && $now < $end;
                }

                return $now >= $start || $now < $end;
            });

        return Inertia::render('unplanned-report/create', [
            'referenceData' => [
                'workCenters' => WorkCenterResource::collection(WorkCenter::all()),
                'categories' => UnplannedReportCategoryResource::collection(UnplannedReportCategory::all()),
                'priorities' => UnplannedReportPriorityResource::collection(UnplannedReportPriority::all()),
                'statuses' => UnplannedReportStatusResource::collection(UnplannedReportStatus::all()),
                'departments' => DepartmentResource::collection(Department::all()),
                'shifts' => ShiftResource::collection(Shift::all()),
                'technicians' => UserResource::collection(User::all()),
                'defaultShift' => $defaultShift,
            ],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(
        StoreUnplannedReportRequest $request,
        UnplannedReportService $unplannedReportService,
    ) {
        $unplannedReportService->create(
            data: $request->validated(),
            actorId: auth()->id(),
        );

        return redirect()
            ->route('unplanned-reports.index')
            ->with('message', [
                "type" => "success",
                "message" => "Unplanned report created successfully."
            ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(UnplannedReport $unplannedReport)
    {
        Gate::authorize('show', $unplannedReport);

        $unplannedReport->load([
            'category',
            'status',
            'priority',
            'department',
            'workCenter',
            'equipment',
            'functionalLocation',
            'reporter',

            'activities' => fn($query) => $query
                ->orderBy('activity_date')
                ->orderBy('created_at'),

            'activities.shift',
            'activities.recorder',
            'activities.technicians',
            'activities.images',

            'statusHistories.fromStatus',
            'statusHistories.toStatus',
            'statusHistories.editor',

            'images',
        ]);

        return Inertia::render('unplanned-report/show', [
            'unplannedReport' => new UnplannedReportResource($unplannedReport),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(UnplannedReport $unplannedReport)
    {
        Gate::authorize('delete', $unplannedReport);

        $unplannedReport->delete();

        return back()->with('message', [
            'type' => 'success',
            'description' => 'Unplanned report deleted successfully',
        ]);
    }
}
