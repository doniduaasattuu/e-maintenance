<?php

namespace App\Http\Controllers;

use App\Http\Requests\UnplannedReport\CompleteUnplannedReportRequest;
use App\Http\Requests\UnplannedReport\StoreUnplannedReportRequest;
use App\Http\Requests\UnplannedReport\UpdateUnplannedReportRequest;
use App\Http\Requests\UnplannedReportActivity\StoreUnplannedReportActivityRequest;
use App\Http\Requests\UnplannedReportActivity\UpdateUnplannedReportActivityRequest;
use App\Http\Resources\DepartmentResource;
use App\Http\Resources\MachineResource;
use App\Http\Resources\ShiftResource;
use App\Http\Resources\UnplannedReportCategoryResource;
use App\Http\Resources\UnplannedReportEquipmentTypeResource;
use App\Http\Resources\UnplannedReportFailureCauseResource;
use App\Http\Resources\UnplannedReportPriorityResource;
use App\Http\Resources\UnplannedReportResource;
use App\Http\Resources\UnplannedReportSectionResource;
use App\Http\Resources\UnplannedReportStatusResource;
use App\Http\Resources\UserResource;
use App\Http\Resources\WorkCenterResource;
use App\Models\Department;
use App\Models\Machine;
use App\Models\Shift;
use App\Models\UnplannedReport;
use App\Models\UnplannedReportActivity;
use App\Models\UnplannedReportCategory;
use App\Models\UnplannedReportEquipmentType;
use App\Models\UnplannedReportFailureCause;
use App\Models\UnplannedReportPriority;
use App\Models\UnplannedReportSection;
use App\Models\UnplannedReportStatus;
use App\Models\User;
use App\Models\WorkCenter;
use App\Services\UnplannedReportAnalyticsService;
use App\Services\UnplannedReportService;
use App\Traits\HasPerPagePreference;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class UnplannedReportController extends Controller
{
    use HasPerPagePreference;

    public function __construct(
        protected UnplannedReportService $unplannedReportService,
        protected UnplannedReportAnalyticsService $unplannedReportAnalyticsService,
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
        'section',
        'failureCause',
        'equipmentType',
    ];

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', UnplannedReport::class);

        $startDate = $request->date('start_date')
            ?? now()->subYear()->startOfDay();

        $endDate = $request->date('end_date')
            ?? now()->endOfDay();

        $perPage = $this->getPerPage($request);
        $actor = $request->user();

        $unplannedReports = UnplannedReport::with($this->relation)
            ->when($request->start_date && $request->end_date, function ($query) use ($request) {
                $query->whereBetween('reported_at', [
                    $request->start_date . ' 00:00:00',
                    $request->end_date . ' 23:59:59'
                ]);
            })
            ->forUserDepartment()
            ->search($request)
            ->latest('reported_at')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('unplanned-report/index', [
            'unplannedReports' => UnplannedReportResource::collection($unplannedReports),

            'referenceData' => [
                'workCenters' => WorkCenterResource::collection(WorkCenter::all()),
                'categories' => UnplannedReportCategoryResource::collection(UnplannedReportCategory::all()),
                'priorities' => UnplannedReportPriorityResource::collection(UnplannedReportPriority::all()),
                'statuses' => UnplannedReportStatusResource::collection(UnplannedReportStatus::all()),
                'departments' => DepartmentResource::collection(Department::all()),
                'shifts' => ShiftResource::collection(Shift::all()),
                'technicians' => UserResource::collection($actor->department_id ? User::where('department_id', $actor->department_id)->get() : User::all()),
                'defaultShift' => $this->unplannedReportService->defaultShift(),
                'sections' => UnplannedReportSectionResource::collection(UnplannedReportSection::all()),
                'causes' => UnplannedReportFailureCauseResource::collection(UnplannedReportFailureCause::all()),
                'equipmentTypes' => UnplannedReportEquipmentTypeResource::collection(UnplannedReportEquipmentType::all()),
                'machines' => MachineResource::collection(Machine::all()),
            ],

            'dashboard' => [
                'stats' => $this->unplannedReportAnalyticsService->getDashboardStats($request),
                'leaderboards' => $this->unplannedReportService->getLeaderboards($request),
            ],

            'filters' => [
                'query' => $request->query('query'),
                'per_page' => (string) $perPage,
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
        Gate::authorize('create_unplannedreport');
        $actor = $request->user();

        return Inertia::render('unplanned-report/create', [
            'referenceData' => [
                'workCenters' => WorkCenterResource::collection(WorkCenter::all()),
                'categories' => UnplannedReportCategoryResource::collection(UnplannedReportCategory::all()),
                'priorities' => UnplannedReportPriorityResource::collection(UnplannedReportPriority::all()),
                'statuses' => UnplannedReportStatusResource::collection(UnplannedReportStatus::all()),
                'departments' => DepartmentResource::collection(Department::all()),
                'shifts' => ShiftResource::collection(Shift::all()),
                'technicians' => UserResource::collection($actor->department_id ? User::where('department_id', $actor->department_id)->get() : User::all()),
                'defaultShift' => $this->unplannedReportService->defaultShift(),
                'sections' => UnplannedReportSectionResource::collection(UnplannedReportSection::all()),
                'causes' => UnplannedReportFailureCauseResource::collection(UnplannedReportFailureCause::all()),
                'equipmentTypes' => UnplannedReportEquipmentTypeResource::collection(UnplannedReportEquipmentType::all()),
                'machines' => MachineResource::collection(Machine::all()),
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
        Gate::authorize('store_unplannedreport');

        $unplannedReportService->create(
            data: $request->validated(),
            actorId: auth()->id(),
        );

        return redirect()
            ->route('unplanned-reports.index')
            ->with('message', [
                "type" => "success",
                "description" => "Unplanned report created successfully."
            ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, UnplannedReport $unplannedReport)
    {
        Gate::authorize('show_unplannedreport');

        $actor = $request->user();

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

            'section',
            'failureCause',
            'equipmentType',

            'breakdown',
            'machine',
        ]);

        return Inertia::render('unplanned-report/show', [
            'unplannedReport' => new UnplannedReportResource($unplannedReport),
            'referenceData' => [
                'workCenters' => WorkCenterResource::collection(WorkCenter::all()),
                'categories' => UnplannedReportCategoryResource::collection(UnplannedReportCategory::all()),
                'priorities' => UnplannedReportPriorityResource::collection(UnplannedReportPriority::all()),
                'statuses' => UnplannedReportStatusResource::collection(UnplannedReportStatus::all()),
                'departments' => DepartmentResource::collection(Department::all()),
                'shifts' => ShiftResource::collection(Shift::all()),
                'technicians' => UserResource::collection($actor->department_id ? User::where('department_id', $actor->department_id)->get() : User::all()),
                'sections' => UnplannedReportSectionResource::collection(UnplannedReportSection::all()),
                'causes' => UnplannedReportFailureCauseResource::collection(UnplannedReportFailureCause::all()),
                'equipmentTypes' => UnplannedReportEquipmentTypeResource::collection(UnplannedReportEquipmentType::all()),
                'machines' => MachineResource::collection(Machine::all()),
            ],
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
    public function update(
        UpdateUnplannedReportRequest $request,
        UnplannedReport $unplannedReport,
        UnplannedReportService $unplannedReportService,
    ) {
        Gate::authorize('edit_unplannedreport');

        $unplannedReportService->update(
            unplannedReport: $unplannedReport,
            data: $request->validated(),
        );

        return redirect()
            ->route('unplanned-reports.show', $unplannedReport)
            ->with('message', [
                'type' => 'success',
                'description' => 'Unplanned report updated successfully',
            ]);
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

    public function forceDelete(
        UnplannedReport $unplannedReport,
        UnplannedReportService $unplannedReportService,
    ) {
        Gate::authorize('forceDelete', $unplannedReport);

        $unplannedReportService->forceDelete($unplannedReport);

        return back()->with('message', [
            'type' => 'success',
            'description' => 'Unplanned report permanently deleted successfully.',
        ]);
    }

    public function addActivity(
        StoreUnplannedReportActivityRequest $request,
        UnplannedReport $unplannedReport,
        UnplannedReportService $unplannedReportService,
    ) {
        Gate::authorize('store_unplannedreportactivity');

        $unplannedReportService->addActivity(
            unplannedReport: $unplannedReport,
            data: $request->validated(),
            actorId: (int) $request->user()->id,
        );

        return back()->with('message', [
            'type' => 'success',
            'description' => 'Activity added successfully.',
        ]);
    }

    public function updateActivity(
        UpdateUnplannedReportActivityRequest $request,
        UnplannedReport $unplannedReport,
        UnplannedReportActivity $unplannedReportActivity,
        UnplannedReportService $unplannedReportService,
    ) {
        try {
            $unplannedReportService->updateActivity(
                unplannedReport: $unplannedReport,
                activity: $unplannedReportActivity,
                data: $request->validated(),
                actorId: (int) $request->user()->id,
            );

            return back()->with('message', [
                'type' => 'success',
                'description' => 'Activity updated successfully.',
            ]);
        } catch (Throwable $e) {
            return back()->with('message', [
                'type' => 'success',
                'description' => $e->getMessage() ?? 'Failed update successfully.',
            ]);
        }
    }

    public function complete(
        CompleteUnplannedReportRequest $request,
        UnplannedReport $unplannedReport,
        UnplannedReportService $unplannedReportService,
    ) {
        try {
            $unplannedReportService->complete(
                unplannedReport: $unplannedReport,
                data: $request->validated(),
                actorId: (int) $request->user()->id,
            );

            return back()->with('message', [
                'type' => 'success',
                'description' => 'Unplanned report completed successfully.',
            ]);
        } catch (Throwable $e) {
            return back()->with('message', [
                'type' => 'error',
                'description' => $e->getMessage() ?? 'Failed to completed unplanned report ' . $unplannedReport->report_id . '.',
            ]);
        }
    }
}
