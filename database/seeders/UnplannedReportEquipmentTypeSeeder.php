<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UnplannedReportEquipmentTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        $equipmentTypes = [
            ['code' => 'GUIDER', 'name' => 'Guider'],
            ['code' => 'DC_MOTOR', 'name' => 'DC Motor'],
            ['code' => 'AC_MOTOR', 'name' => 'AC Motor'],
            ['code' => 'DC_DRIVE', 'name' => 'DC Drive'],
            ['code' => 'AC_DRIVE', 'name' => 'AC Drive'],
            ['code' => 'DCS', 'name' => 'DCS'],
            ['code' => 'QCS', 'name' => 'QCS'],
            ['code' => 'PLC_MCS', 'name' => 'PLC/MCS'],
            ['code' => 'INVERTER', 'name' => 'Inverter'],
            ['code' => 'HYDRAULICS', 'name' => 'Hydraulics (Host/Valve)'],
            ['code' => 'PNEUMATICS', 'name' => 'Pneumatics (Tube/Cylinder)'],
            ['code' => 'RELAY', 'name' => 'Relay'],
            ['code' => 'CRANE', 'name' => 'Crane'],
            ['code' => 'SENSOR_PROX_LIMIT', 'name' => 'Sensor/Prox/Limit'],
            ['code' => 'ENCODER', 'name' => 'Encoder'],
            ['code' => 'LIGHTING_POWER_PLUG', 'name' => 'Lighting/Power plug'],
            ['code' => 'TRANSMITTER', 'name' => 'Transmitter (CS/PT/LT/FI/Loadcell)'],
            ['code' => 'VALVE', 'name' => 'Valve (CV/On-off/HV)'],
            ['code' => 'MDP_MCC_BREAKER_MAGNETIC', 'name' => 'MDP/MCC/Breaker/Magnetic'],
            ['code' => 'CABLE', 'name' => 'Cable'],
            ['code' => 'SOLENOID_VALVE', 'name' => 'Solenoid valve'],
            ['code' => 'TRANSFORMER', 'name' => 'Transformer'],
            ['code' => 'SWITCHGEAR', 'name' => 'Switchgear'],
            ['code' => 'SWITCH', 'name' => 'Switch'],
            ['code' => 'EMITTER', 'name' => 'Emitter'],
            ['code' => 'COS', 'name' => 'COS'],
            ['code' => 'OTHER', 'name' => 'Other'],
        ];

        $data = array_map(fn($type) => [
            ...$type,
            'created_at' => $now,
            'updated_at' => $now,
        ], $equipmentTypes);

        DB::table('unplanned_report_equipment_types')->upsert(
            $data,
            ['code'],
            ['name', 'updated_at']
        );
    }
}
