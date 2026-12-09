<?php

namespace App\Services;

use App\Models\Improvement;
use App\Models\ImprovementStatus;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class ImprovementService
{


    protected function generateImprovementNo(): string
    {
        do {
            $number = sprintf(
                'IMP-%s-%s',
                now()->format('Ym'),
                Str::upper(Str::random(6))
            );
        } while (
            Improvement::withTrashed()
            ->where('code', $number)
            ->exists()
        );

        return $number; // IMP-202611-ABC123
    }

    public function create(array $data, User $actor): Improvement
    {
        $now = Carbon::now('Asia/Jakarta');
        $storedPaths = [];

        try {
            return DB::transaction(function () use ($data, $actor, $now, $storedPaths) {
                $proposedStatus = ImprovementStatus::query()
                    ->where('name', 'Proposed')
                    ->firstOrFail();

                $improvement = Improvement::create([
                    ...$data,
                    'code' => $this->generateImprovementNo(),
                    'improvement_status_id' => $proposedStatus->id,
                    'created_by' => $actor->id,
                    'created_at' => $now,
                    'proposed_at' => $now,
                ]);

                return $improvement;
            });
        } catch (Throwable $exception) {
            throw $exception;
        }
    }
}
