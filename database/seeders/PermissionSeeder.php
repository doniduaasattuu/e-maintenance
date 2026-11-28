<?php

namespace Database\Seeders;

use Database\Seeders\Traits\HasPermissionGenerator;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    use HasPermissionGenerator;
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $models = [
            'User',
            'Role',
            'Permission',
            'Department',
            'Division',
            'WorkCenter',
            'FunctionalLocation',
            'Equipment',
            'Material',
            'EquipmentClass',
            'EquipmentStatus',
            'EquipmentType',
            'InstallDismantleHistory',
            'Inspection',
            'InspectionMotor',
            'InspectionPanel',
            'InspectionTransformer',
            'InspectionAirConditioner',
            'Report',
            'FindingType',
            'FindingClause',
            'FindingStatus',
            'FindingPriority',
            'CauseCode',
            'Finding',
            'FindingImage',
            'Audit',
            'Abnormality',
            'Repository',
            'MaterialUnit',
            'MaterialType',
            'Image',
            'ImprovementCategory',
            'ImprovementStatus',
            'Improvement',
            'ImprovementImage',
            'Shift',
            'UnplannedReportCategory',
            'UnplannedReportStatus',
            'UnplannedReportPriority',
            'UnplannedReport',
            'UnplannedReportActivity',
            'UnplannedReportImage',
        ];

        $this->generatePermissions($models);
    }
}
