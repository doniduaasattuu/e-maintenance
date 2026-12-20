import { LucideIcon } from 'lucide-react';
import type { Config } from 'ziggy-js';

export interface Auth {
    roles: string[];
    permissions: Record<string, boolean>;
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
    permission?: string;
    roles?: string[];
    children?: string[];
    subItems?: NavItem[];
    multiple?: boolean;
}

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

export interface Message {
    type: 'success' | 'error' | 'warning' | 'info';
    description: string;
    action?: {
        label: string;
        url: string;
        method: HttpMethod;
    };
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: Config & { location: string };
    sidebarOpen: boolean;
    permissions: Record<string, boolean>;
    message: Message;
    notifications: {
        findings: {
            audit_open: number;
            abnormality_open: number;
        };
    };
    config: {
        maximumFileUpload: number;
    };
    preferFunclocCode: boolean;
    [key: string]: unknown;
}

export interface Division {
    id: number;
    code: string;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface Department {
    id: number;
    code: string;
    name: string;
    division_id: number;
    division?: Division;
    users: number;
    created_at: string;
    updated_at: string;
}

export interface Position {
    id: number;
    code: string;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface WorkCenter {
    id: number;
    code: string;
    name: string;
    department_id: number;
    department?: Department;
    created_at: string;
    updated_at: string;
}

export interface User {
    id: number;
    employee_id: string;
    name: string;
    email: string;
    phone_number?: string;
    avatar?: string;
    email_verified_at: string | null;
    department?: Department;
    position?: Position;
    work_center?: WorkCenter;
    department_id?: number;
    position_id?: number;
    work_center_id?: number;
    isOnline?: boolean;
    deleted_at?: string;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Permission {
    id: number;
    name: string;
    guard_name: string;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Role {
    id: number;
    name: string;
    guard_name: string;
    permissions?: Permission[];
    created_at: string;
    updated_at: string;
}

export interface MetaLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Meta {
    current_page: number;
    from: number;
    last_page: number;
    links: MetaLink[];
    path: string;
    per_page: number;
    to: number;
    total: number;
}

// MASTER DATA
export interface FunctionalLocation {
    id: number;
    code: string;
    equipments?: Equipment[];
    findings?: Finding[];
    description: string;
    created_at: string;
    updated_at: string;
    plant_id?: number;

    images: null | Image[];
    plant?: Plant;
}

export interface EquipmentClass {
    id: number;
    code: string;
    name: string;
    formable_type: string;
    description: string | null;
    created_at: string;
    updated_at: string;

    equipments: Equipment[] | null;
    types: EquipmentType[] | null;
}

export interface EquipmentStatus {
    id: number;
    code: string;
    name: string;
    description: string | null;
    created_at: string;
    updated_at: string;
}

export interface Equipment {
    id: number;
    code: string;
    sort_field: string;
    description: string | null;
    functional_location_id: number | null;
    findings?: Finding[];
    equipment_class_id: number | null;
    equipment_status_id: number | null;
    equipment_type_id: number | null;
    functionalLocation: FunctionalLocation | null;

    eclass: EquipmentClass | null;
    status: EquipmentStatus | null;
    type: EquipmentType | null;
    images: null | Image[];
    repositories: Repository[] | [null];

    created_at: string;
    updated_at: string;
}

export interface InstallDismantleHistory {
    id: number;
    equipment_id: number;
    from_status_id: number;
    to_status_id: number;
    from_sort_field: string | null;
    to_sort_field: string | null;
    from_functional_location_id: number;
    to_functional_location_id: number;
    changed_by: number;
    changed_at: string;
    note: string;
    created_at: string;
    updated_at: string;
    equipment: Equipment;
    fromStatus: EquipmentStatus;
    toStatus: EquipmentStatus;
    fromFunctionalLocation: FunctionalLocation | null;
    toFunctionalLocation: FunctionalLocation | null;
    changedBy: User | null;
}

export interface InspectionForm {
    equipment_id: number;
    formable_id: number;
    formable_type: string;
    equipment: Equipment;
}

export interface InspectionMotor {
    id: number;
    is_operational: number;
    is_clean: number;
    number_of_greasing: number;
    temperature_de: string | null; // decimal
    temperature_body: string | null; // decimal
    temperature_nde: string | null; // decimal
    vibration_dev: string | null; // decimal
    vibration_deh: string | null; // decimal
    vibration_dea: string | null; // decimal
    vibration_def: string | null; // decimal
    is_noisy_de: number;
    vibration_ndev: string | null; // decimal
    vibration_ndeh: string | null; // decimal
    vibration_ndef: string | null; // decimal
    is_noisy_nde: number;
    inspected_by: number | null;
    created_at: string;
    updated_at: string;
    inspectedBy: User | null;
    inspectionForm: InspectionForm;
}

export interface InspectionPanel {
    id: number;
    is_operational: number;
    is_clean: number;
    temperature_incoming_r: string | null; // decimal
    temperature_incoming_s: string | null; // decimal
    temperature_incoming_t: string | null; // decimal
    temperature_cabinet: string | null; // decimal
    temperature_outgoing_r: string | null; // decimal
    temperature_outgoing_s: string | null; // decimal
    temperature_outgoing_t: string | null; // decimal
    current_r: string | null; // decimal
    current_s: string | null; // decimal
    current_t: string | null; // decimal
    inspected_by: number | null;
    created_at: string;
    updated_at: string;
    inspectedBy: User | null;
    inspectionForm: InspectionForm;
}

export interface InspectionTransformer {
    id: number;
    is_operational: number;
    is_clean: number;
    primary_current_r: string | null; // decimal
    primary_current_s: string | null; // decimal
    primary_current_t: string | null; // decimal
    primary_voltage_r: string | null; // decimal
    primary_voltage_s: string | null; // decimal
    primary_voltage_t: string | null; // decimal
    secondary_current_r: string | null; // decimal
    secondary_current_s: string | null; // decimal
    secondary_current_t: string | null; // decimal
    secondary_voltage_r: string | null; // decimal
    secondary_voltage_s: string | null; // decimal
    secondary_voltage_t: string | null; // decimal
    temperature_oil: string | null; // decimal
    temperature_winding: string | null; // decimal
    desicant_level_id: number;
    inspected_by: number | null;
    created_at: string;
    updated_at: string;
    inspectedBy: User | null;
    inspectionForm: InspectionForm;
}

export interface InspectionAirConditioner {
    id: number;
    is_operational: number;
    is_drain_leaking: number;
    current_load: string | null;
    blowing_temperature: string | null;
    ambient_temperature: string | null;
    is_filter_clean: number;
    is_evaporator_clean: number;
    is_condensor_clean: number;
    inspected_by: number | null;
    created_at: string;
    updated_at: string;
    inspectedBy: User | null;
    inspectionForm: InspectionForm;
}

export interface Image {
    id: number;
    path: string;
    url: string;
    created_at: string;
    updated_at: string;
}

export interface MaterialUnit {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface MaterialType {
    id: number;
    code: string;
    description: string;
    created_at: string;
    updated_at: string;
}

export interface Material {
    id: number;
    code: string;
    name: string;
    price: number;
    material_unit_id: number | null;
    material_type_id: number | null;

    unit: MaterialUnit | null;
    type: MaterialType | null;
    images: null | Image[];
    pivot?: {
        id: number;
        quantity: number;
        note: string;
    };

    created_at: string;
    updated_at: string;
}

export interface Repository {
    id: number;
    title: string;
    path: string;
    url: string;
    extension: ?string;
    mime_type: ?string;
    uploaded_by: number | null;
    uploadedBy: User | null;
    created_at: string;
    updated_at: string;

    can: {
        show: boolean;
        update: boolean;
        delete: boolean;
    };
}

export interface FindingType {
    id: number;
    code: string;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;
}

export interface FindingClause {
    id: number;
    code: string;
    type: string;
    title: string;
    description: string;
    created_at: string;
    updated_at: string;
}

export interface FindingStatus {
    id: number;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;
}

export interface FindingPriority {
    id: number;
    label: string;
    description: string;
    sla_resolution_hours?: string;
    color_code?: string;
    minimum_point: number;
    maximum_point: number;
    created_at: string;
    updated_at: string;
}

export interface CauseCode {
    id: number;
    code: string;
    description: string;
    created_at: string;
    updated_at: string;
}

export interface Finding {
    id: number;
    description: string;
    rectification_action?: string;
    notification: string;

    // Relasi (Optional karena menggunakan whenLoaded di Resource)
    type?: FindingType;
    clause?: FindingClause;
    status?: FindingStatus;
    priority?: FindingPriority;
    causeCode?: CauseCode;
    department?: Department;
    workCenter?: WorkCenter;
    equipment?: Equipment;
    functionalLocation?: FunctionalLocation;

    inspector?: User | null;
    rectifier?: USer | null;
    verifier?: User | null; // Bisa null jika belum diverifikasi

    images?: FindingImage[];
    gallery?: {
        before: FindingImage[];
        after: FindingImage[];
    };

    due_date: string;
    due_date_readable: string;
    is_overdue: boolean;

    // Timestamps
    created_at: string;
    created: string;
    updated_at: string;
    closed_at: string | null;
    deleted_at: string;
    closed: string | null;

    month: {
        created: string | null;
        closed: string | null;
        deleted: string | null;
    };

    deleted_reason: string;
    deletedBy?: User | null;

    can: {
        show: boolean;
        update: boolean;
        delete: boolean;
    };
}

export interface FindingImage {
    id: number;
    finding_id: number;
    file_path: string;
    url: string;
    category: 'before' | 'after';
    original_name: string;
    created_at: string;
    updated_at: string;
}

export interface Plant {
    id: number;
    code: string;
    name: string;
    sort_order: number;
    created_at: string;
    updated_at: string;

    functionalLocation?: FunctionalLocation;
}

export interface EquipmentType {
    id: number;
    equipment_class_id: number;
    code: string;
    name: string;
    description?: string;
    is_active: number;
    created_at: string;
    updated_at: string;

    equipmentClass: EquipmentClass | null;
}

export interface ImprovementCategory {
    id: number;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;

    improvements?: Improvement[] | null;
}

export interface ImprovementStatus {
    id: number;
    name: string;
    color: string;
    sequence: number;
    created_at: string;
    updated_at: string;

    improvements?: Improvement[] | null;
}

export interface Improvement {
    id: number;

    improvement_no: string;
    title: string;

    functional_location_id: number;
    equipment_id: number | null;
    department_id: number | null;
    improvement_category_id: number;
    improvement_status_id: number;

    problem: string;
    description: string;
    root_cause: string;

    expected_benefit: string | null;
    actual_benefit: string | null;

    implementation_date: string | null;
    remarks: string | null;

    functionalLocation?: FunctionalLocation | null;
    equipment?: Equipment | null;
    department?: Department | null;
    category?: ImprovementCategory | null;
    status?: ImprovementStatus | null;

    images?: ImprovementImage[];
    gallery?: {
        before: ImprovementImage[];
        after: ImprovementImage[];
    };

    creator?: User | null;
    approver?: User | null;

    // images?: ImprovementImage[] | null;
    // findings?: Finding[] | null;
    // documents?: Repository[] | null;

    created_at: string;
    updated_at: string;

    can: {
        show: boolean;
        update: boolean;
        delete: boolean;
        submit: boolean;
        implement: boolean;
        approve: boolean;
        verify: boolean;
        reject: boolean;
    };
}

export interface ImprovementImage {
    id: number;
    improvement_id: number;
    file_path: string;
    url: string;
    category: 'before' | 'after';
    original_name: string;
    created_at: string;
    updated_at: string;
}

export interface UnplannedReportCategory {
    id: number;
    code: string;
    name: string;
    description: string | null;
    created_at: string;
    updated_at: string;
}

export interface UnplannedReportStatus {
    id: number;
    code: string;
    name: string;
    description: string | null;
    created_at: string;
    updated_at: string;
}

export interface UnplannedReportPriority {
    id: number;
    code: string;
    name: string;
    sla_resolution_hours: number | null;
    weight: number;
    description: string | null;
    created_at: string;
    updated_at: string;
}

export interface Shift {
    id: number;
    name: string;
    start_time: string;
    end_time: string;
    time: string;
    description: string;
    created_at: string;
    updated_at: string;
}

export interface UnplannedReport {
    id: number;
    report_no: string;
    title: string;
    description: string | null;
    unplanned_report_category_id: number;
    unplanned_report_status_id: number | null;
    unplanned_report_priority_id: number | null;
    unplanned_report_section_id: number | null;
    unplanned_report_failure_cause_id: number | null;
    unplanned_report_equipment_type_id: number | null;
    department_id: number | null;
    work_center_id: number | null;
    equipment_id: number | null;
    machine_id: number | null;
    functional_location_id: number | null;
    reported_by: number;
    reported_at: string;
    completed_at: string | null;
    created_at: string | null;
    updated_at: string | null;
    deleted_at: string | null;

    category?: UnplannedReportCategory | null;
    status?: UnplannedReportStatus | null;
    priority?: UnplannedReportPriority | null;
    department?: Department | null;
    workCenter?: WorkCenter | null;
    equipment?: Equipment | null;
    functionalLocation?: FunctionalLocation | null;
    reporter?: User | null;
    activities?: UnplannedReportActivity[] | [] | null;
    images?: UnplannedReportImage[] | null;
    statusHistories?: UnplannedReportStatusHistory[] | null;
    breakdown?: UnplannedReportBreakdown | null;
    machine?: Machine | null;

    section?: UnplannedReportSection | null;
    failureCause?: UnplannedReportFailureCause | null;
    equipmentType?: UnplannedReportEquipmentType | null;

    can: {
        show: boolean;
        update: boolean;
        delete: boolean;
        bulk_delete: boolean;
    };
}

export interface UnplannedReportActivity {
    id: number;
    unplanned_report_id: number;
    shift_id: number;
    recorded_by: number;
    activity_date: string;
    cause: string;
    action_taken: string;
    notes: string;
    created_at: string;
    updated_at: string;

    unplannedReport: UnplannedReport | null;
    shift: Shift | null;
    recorder: User;
    technicians: User[] | null;
    images: UnplannedReportImage[] | null;

    can: {
        update: boolean;
    };
}

export interface UnplannedReportImage {
    id: number;
    unplanned_report_id: number;
    unplanned_report_log_id: number;
    url: string;
    path: string;
    category: string;
    original_name: string | null;
    uploaded_by: number;
    created_at: string | null;
    updated_at: string | null;

    unplannedReport?: UnplannedReport | null;
    unplannedReportLog?: UnplannedReportActivity | null;
    uploader?: User | null;
}

export interface UnplannedReportStatusHistory {
    id: number;
    unplanned_report_id: number;
    from_status_id: number;
    to_status_id: number;
    changed_by: number;
    note: string | null;
    created_at: string | null;

    unplannedReport?: UnplannedReport | null;
    fromStatus?: UnplannedReportStatus | null;
    toStatus?: UnplannedReportStatus | null;
    editor?: User | null;
}

export interface AIModel {
    id: string;
    name: string;
    description: string;
}

export interface DashboardUnplannedReportStats {
    total_jobs: number;
    total_completed_jobs: number;
    total_in_progress_jobs: number;
    total_priority_points: number;
    total_active_technicians: number;
}

export interface ReportingPersonnelRanking {
    rank: number;
    id: number;
    name: string;
    total_reports: number;
    percentage: number;
}

export interface TechnicianPerformanceRanking {
    rank: number;
    id: number;
    name: string;
    jobs_done: number;
    completed: number;
    in_progress: number;
    performance_score: number;
}

export interface Leaderboards {
    reporting_personnel: ReportingPersonnelRanking[];
    technicians: TechnicianPerformanceRanking[];
}

export interface DashboardStats {
    total_jobs: number;
    total_completed_jobs: number;
    total_in_progress_jobs: number;
    total_active_technicians: number;
}

export interface UnplannedReportDashboard {
    stats: DashboardStats;
    leaderboards: Leaderboards;
}

export interface UnplannedReportSection {
    id: number;
    code: string;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface UnplannedReportFailureCause {
    id: number;
    code: string;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface UnplannedReportEquipmentType {
    id: number;
    code: string;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface Machine {
    id: number;
    code: string;
    name: string;
    created_at: string;
    updated_at: string;

    unplannedReports?: UnplannedReport[] | null;
}

export interface UnplannedReportBreakdown {
    id: number;
    unplanned_report_id: number;

    breakdown_started_at: string;
    work_started_at: string | null;
    work_completed_at: string | null;
    machine_started_at: string | null;
    returned_to_service_at: string | null;

    breakdown_time_minutes: number | null;
    waiting_time_minutes: number | null;
    repair_duration_minutes: number | null;
    startup_waiting_time_minutes: number | null;
    recovery_time_minutes: number | null;

    remarks: string | null;

    created_at: string;
    updated_at: string;

    unplannedReport?: UnplannedReport;
}

interface AnalyticsData {
    stats: DashboardUnplannedReportStats;

    by_category: GroupAnalytics[];
    by_section: GroupAnalytics[];
    by_failure_cause: GroupAnalytics[];
    by_equipment_type: GroupAnalytics[];
    by_department: GroupAnalytics[];
    by_machine: GroupAnalytics[];

    monthly_trend: {
        month: string;
        total: number;
    }[];

    filters: {
        start_date: string;
        end_date: string;
    };
}

interface GroupAnalytics {
    name: string;
    total: number;
}
