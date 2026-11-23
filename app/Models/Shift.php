<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Shift extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'start_time',
        'end_time',
        'description',
    ];

    protected function getTime(): Attribute
    {
        return Attribute::make(
            get: fn(mixed $value, array $attributes) => (substr($attributes['start_time'], 0, 5) ?? '') . '-' . (substr($attributes['end_time'], 0, 5) ?? ''),
        );
    }

    public function logs(): HasMany
    {
        return $this->hasMany(WorkOrderLog::class, 'shift_id', 'id');
    }
}
