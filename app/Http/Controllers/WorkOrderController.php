<?php

namespace App\Http\Controllers;

use App\Http\Resources\WorkOrderResource;
use App\Models\WorkOrder;
use App\Services\WorkOrderService;
use App\Traits\HasPerPagePreference;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class WorkOrderController extends Controller
{
    use HasPerPagePreference;

    public function __construct(
        protected WorkOrderService $workOrderService
    ) {}

    protected $relation = [
        'status',
        'priority',
        'department',
        'workCenter',
        'equipment',
        'functionalLocation',
        'reporter',
        'logs',
    ];

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', WorkOrder::class);

        $perPage = $this->getPerPage($request);

        $workOrders = WorkOrder::with($this->relation)
            ->search($request)
            ->latest('reported_at')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('work-order/index', [
            'workOrders' => WorkOrderResource::collection($workOrders),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(WorkOrder $workOrder)
    {
        Gate::authorize('show', $workOrder);

        $workOrder->load([
            'status',
            'priority',
            'department',
            'workCenter',
            'equipment',
            'functionalLocation',
            'reporter',

            'logs' => fn($query) => $query
                ->orderBy('activity_date')
                ->orderBy('created_at'),

            'logs.shift',
            'logs.recorder',
            'logs.technicians',
            'logs.images',

            'statusHistories.fromStatus',
            'statusHistories.toStatus',
            'statusHistories.editor',

            'images',
        ]);

        return Inertia::render('work-order/show', [
            'workOrder' => new WorkOrderResource($workOrder),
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
    public function destroy(string $id)
    {
        //
    }
}
