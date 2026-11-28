<?php

namespace App\Models;

use Illuminate\Contracts\Database\Query\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Http\Request;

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
        $department = $request->query('department');
        $workCenterCode = $request->query('work-center');
        $withTrashed = $request->boolean('withTrashed');

        if ($search) {
            $builder->where(function ($query) use ($search) {
                $query
                    ->where('report_no', 'LIKE', "%{$search}%")
                    ->orWhere('title', 'LIKE', "%{$search}%")
                    ->orWhere('description', 'LIKE', "%{$search}%");
            });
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

        if ($withTrashed) {
            $builder->withTrashed();
        }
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
}
