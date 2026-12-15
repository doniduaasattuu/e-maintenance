<?php

namespace App\Services;

use App\Models\Improvement;
use App\Models\ImprovementStatus;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class ImprovementService
{
    protected string $disk = 'public';
    protected string $storedPaths = 'images/improvements';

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
        $storedImages = [];

        try {
            $beforeImages = $data['images_before'] ?? [];
            $afterImages = $data['images_after'] ?? [];

            unset(
                $data['images_before'],
                $data['images_after'],
            );

            return DB::transaction(function () use ($data, $actor, $now, $storedImages, $beforeImages, $afterImages) {
                $defaultStatus = ImprovementStatus::query()
                    ->where('name', 'Draft')
                    ->firstOrFail();

                $improvement = Improvement::create([
                    ...$data,
                    'code' => $this->generateImprovementNo(),
                    'improvement_status_id' => $defaultStatus->id,
                    'created_by' => $actor->id,
                    'created_at' => $now,
                    'proposed_at' => $now,
                ]);

                foreach ($beforeImages as $image) {
                    $this->storeImages($image, $improvement, $storedImages);
                }

                foreach ($afterImages as $image) {
                    $this->storeImages($image, $improvement, $storedImages);
                }

                return $improvement->load([
                    'functionalLocation',
                    'equipment',
                    'department',
                    'category',
                    'status',
                    'creator',
                    'approver',
                    'images',
                ]);
            });
        } catch (Throwable $exception) {

            if (!empty($storedImages)) {
                Storage::disk($this->disk)->delete($storedImages);
            }

            throw $exception;
        }
    }

    private function storeImages(UploadedFile $image, Improvement $improvement, array $storedImages)
    {
        $path = $image->store("$this->storedPaths/$improvement->improvement_no");

        if (!$path) {
            throw new \RuntimeException(
                'Failed to upload improvement image.'
            );
        }

        $storedImages[] = $path;

        $improvement->images()->create([
            'file_path' => $path,
            'category' => 'before',
            'original_name' => $image->getClientOriginalName(),
        ]);
    }
}
