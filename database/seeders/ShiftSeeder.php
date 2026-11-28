<?php

namespace Database\Seeders;

use App\Models\Shift;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ShiftSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $shifts = [
            [
                'name' => 'Shift 1',
                'start_time' => '00:00',
                'end_time' => '08:00',
                'description' => 'Work begins at 00:00 WIB and ends at 08:00 WIB, with a 1-hour break from 04:00 WIB to 05:00 WIB.',
            ],
            [
                'name' => 'Shift 2',
                'start_time' => '08:00',
                'end_time' => '16:00',
                'description' => 'Work begins at 08:00 WIB and ends at 16:00 WIB, with a 1-hour break from 12:00 WIB to 13:00 WIB.',
            ],
            [
                'name' => 'Shift 3',
                'start_time' => '16:00',
                'end_time' => '00:00',
                'description' => 'Work begins at 16:00 WIB and ends at 00:00 WIB, with a 1-hour break from 18:00 WIB to 19:00 WIB.',
            ],
            [
                'name' => 'Non Shift',
                'start_time' => '08:00',
                'end_time' => '16:00',
                'description' => 'Work begins at 08:00 WIB and ends at 16:00 WIB, with a 1-hour break from 12:00 WIB to 13:00 WIB.',
            ],
        ];

        foreach ($shifts as $index => $shift) {
            Shift::updateOrCreate(
                ['name' => $shift['name']],
                [
                    'start_time' => $shift['start_time'],
                    'end_time' => $shift['end_time'],
                    'description' => $shift['description'],
                ]
            );
        }
    }
}
