<?php

namespace App\Models;

use Illuminate\Contracts\Database\Query\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Http\Request;
use Spatie\Permission\Exceptions\PermissionDoesNotExist;

class UnplannedReport extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'report_no',
        'title',
        'description',
        'unplanned_report_category_id',
        'unplanned_report_priority_id',
        'unplanned_report_status_id',
        'department_id',
        'work_center_id',
        'equipment_id',
        'functional_location_id',
        'unplanned_report_section_id',
        'unplanned_report_failure_cause_id',
        'unplanned_report_equipment_type_id',
        'machine_id',
        'reported_by',
        'reported_at',
        'completed_at',
        'created_at',
        'updated_at',
        'deleted_at',
    ];

    #[Scope]
    protected function scopeSearch(Builder $builder, Request $request): void
    {
        $search = trim($request->query('query'));
        $shift = $request->query('shift');
        $department = $request->query('department');
        $category = $request->query('unplanned-report-category');
        $priority = $request->query('unplanned-report-priority');

        $section = $request->query('section');
        $failureCause = $request->query('failureCause');
        $equipmentType = $request->query('equipmentType');

        $status = $request->query('unplanned-report-status');
        $workCenterCode = $request->query('work-center');

        $machine = $request->query('machine');

        $withTrashed = $request->boolean('withTrashed');

        if ($search) {
            $builder->where(function ($query) use ($search) {
                $query
                    ->where('unplanned_reports.report_no', 'LIKE', "%{$search}%")
                    ->orWhere('unplanned_reports.title', 'LIKE', "%{$search}%")
                    ->orWhere('unplanned_reports.description', 'LIKE', "%{$search}%")
                    ->orWhereRelation('reporter', function (Builder $q) use ($search) {
                        $q
                            ->where('name', 'LIKE', "%{$search}%")
                            ->orWhere('employee_id', 'LIKE', "%{$search}%");
                    });
            });
        }

        if ($shift && is_array($shift)) {
            $builder->whereHas('activities.shift', function ($shiftQuery) use ($shift) {
                $shiftQuery->whereIn(
                    'name',
                    (array) $shift,
                );
            });
        }

        if ($machine && is_array($machine)) {
            $builder->whereHas('machine', function ($query) use ($machine) {
                $query->whereIn('code', $machine);
            });
        } elseif ($machine && is_string($machine)) {
            $builder->whereRelation('machine', 'code', $machine);
        }

        if ($category && is_array($category)) {
            $builder->whereHas('category', function ($query) use ($category) {
                $query->whereIn('code', $category);
            });
        } elseif ($category && is_string($category)) {
            $builder->whereRelation('category', 'code', $category);
        }

        if ($priority && is_array($priority)) {
            $builder->whereHas('priority', function ($query) use ($priority) {
                $query->whereIn('code', $priority);
            });
        } elseif ($priority && is_string($priority)) {
            $builder->whereRelation('priority', 'code', $priority);
        }

        if ($status && is_array($status)) {
            $builder->whereHas('status', function ($query) use ($status) {
                $query->whereIn('code', $status);
            });
        } elseif ($status && is_string($status)) {
            $builder->whereRelation('status', 'code', $status);
        }

        if ($department && is_array($department)) {
            $builder->whereHas('department', function ($query) use ($department) {
                $query->whereIn('code', $department);
            });
        } elseif ($department && is_string($department)) {
            $builder->whereRelation('department', 'code', $department);
        }

        if ($workCenterCode && is_array($workCenterCode)) {
            $builder->whereHas('workCenter', function ($query) use ($workCenterCode) {
                $query->whereIn('code', $workCenterCode);
            });
        } elseif ($workCenterCode && is_string($workCenterCode)) {
            $builder->whereRelation('workCenter', 'code', $workCenterCode);
        }

        if ($section && is_array($section)) {
            $builder->whereHas('section', function ($query) use ($section) {
                $query->whereIn('code', $section);
            });
        } elseif ($section && is_string($section)) {
            $builder->whereRelation('section', 'code', $section);
        }

        if ($failureCause && is_array($failureCause)) {
            $builder->whereHas('failureCause', function ($query) use ($failureCause) {
                $query->whereIn('code', $failureCause);
            });
        } elseif ($failureCause && is_string($failureCause)) {
            $builder->whereRelation('failureCause', 'code', $failureCause);
        }

        if ($equipmentType && is_array($equipmentType)) {
            $builder->whereHas('equipmentType', function ($query) use ($equipmentType) {
                $query->whereIn('code', $equipmentType);
            });
        } elseif ($equipmentType && is_string($equipmentType)) {
            $builder->whereRelation('equipmentType', 'code', $equipmentType);
        }

        if ($withTrashed) {
            $builder->withTrashed();
        }
    }
    #[Scope]
    protected function scopeForUserDepartment(Builder $query): void
    {
        $user = auth()->user();

        if (!$user) {
            return;
        }

        $hasViewAllPermission = false;

        try {
            $hasViewAllPermission = $user->hasPermissionTo(
                'view_all_unplannedreport'
            );
        } catch (PermissionDoesNotExist $e) {
            $hasViewAllPermission = false;
        }

        if ($user->hasRole('Admin') || $hasViewAllPermission) {
            return;
        }

        $userDeptId = $user->department_id;
        $userId = $user->id;

        $query->where(function (Builder $q) use ($userDeptId, $userId) {
            $q->where(function (Builder $subQuery) use ($userDeptId) {
                $subQuery
                    ->where('unplanned_reports.department_id', $userDeptId)
                    ->orWhereNull('unplanned_reports.department_id');
            })
                ->orWhere('unplanned_reports.reported_by', $userId);
        });
    }

    public function breakdown(): HasOne
    {
        return $this->hasOne(UnplannedReportBreakdown::class);
    }

    public function machine(): BelongsTo
    {
        return $this->belongsTo(Machine::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportCategory::class, 'unplanned_report_category_id');
    }

    public function status(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportStatus::class, 'unplanned_report_status_id');
    }

    public function priority(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportPriority::class, 'unplanned_report_priority_id');
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    public function workCenter(): BelongsTo
    {
        return $this->belongsTo(WorkCenter::class, 'work_center_id');
    }

    public function equipment(): BelongsTo
    {
        return $this->belongsTo(Equipment::class, 'equipment_id');
    }

    public function functionalLocation(): BelongsTo
    {
        return $this->belongsTo(FunctionalLocation::class, 'functional_location_id');
    }

    public function activities(): HasMany
    {
        return $this->hasMany(UnplannedReportActivity::class, 'unplanned_report_id', 'id');
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(UnplannedReportStatusHistory::class, 'unplanned_report_id', 'id');
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reported_by', 'id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(UnplannedReportImage::class, 'unplanned_report_id', 'id');
    }

    public function section(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportSection::class, 'unplanned_report_section_id', 'id');
    }

    public function failureCause(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportFailureCause::class, 'unplanned_report_failure_cause_id', 'id');
    }

    public function equipmentType(): BelongsTo
    {
        return $this->belongsTo(UnplannedReportEquipmentType::class, 'unplanned_report_equipment_type_id', 'id');
    }
}
