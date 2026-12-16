<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MachineSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        $machines = [
            ['code' => 'BM1', 'name' => 'Board Machine #1'],
            ['code' => 'BM2', 'name' => 'Board Machine #2'],
            ['code' => 'BM3', 'name' => 'Board Machine #3'],
            ['code' => 'BM7', 'name' => 'Board Machine #7'],
            ['code' => 'BM5', 'name' => 'Board Machine #5'],
            ['code' => 'BM8', 'name' => 'Board Machine #8'],
            ['code' => 'ENC', 'name' => 'Energy Center'],
            ['code' => 'OHTER', 'name' => 'Other'],
        ];

        $data = array_map(fn($machine) => [
            ...$machine,
            'created_at' => $now,
            'updated_at' => $now,
        ], $machines);

        DB::table('machines')->upsert(
            $data,
            ['code'],
            ['name', 'updated_at']
        );
    }
}
