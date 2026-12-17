import UnplannedReportForm, { UnplannedReportFormData } from '@/components/forms/unplanned-report-form';
import usePermissions from '@/hooks/use-permissions';
import AppLayout from '@/layouts/app-layout';
import FormLayout from '@/layouts/form/layout';
import { UI_STRINGS } from '@/lib/ui-strings';
import { getCurrentDate } from '@/lib/utils';
import {
    BreadcrumbItem,
    Department,
    Machine,
    SharedData,
    Shift,
    UnplannedReportCategory,
    UnplannedReportEquipmentType,
    UnplannedReportFailureCause,
    UnplannedReportPriority,
    UnplannedReportSection,
    UnplannedReportStatus,
    User,
    WorkCenter,
} from '@/types';
import { useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

const strings = UI_STRINGS;
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: strings.UNPLANNED_REPORT?.plural ?? 'Unplanned Reports',
        href: route('unplanned-reports.index'),
    },
    {
        title: 'Create',
        href: '#',
    },
];

export interface UnplannedReportCreateProps {
    referenceData: {
        workCenters: {
            data: WorkCenter[];
        };
        categories: {
            data: UnplannedReportCategory[];
        };
        priorities: {
            data: UnplannedReportPriority[];
        };
        statuses: {
            data: UnplannedReportStatus[];
        };
        departments: {
            data: Department[];
        };
        shifts: {
            data: Shift[];
        };
        technicians: {
            data: User[];
        };
        defaultShift: Shift;
        sections: {
            data: UnplannedReportSection[];
        };
        causes: {
            data: UnplannedReportFailureCause[];
        };
        equipmentTypes: {
            data: UnplannedReportEquipmentType[];
        };
        machines: {
            data: Machine[];
        };
    };
}

export default function Create({ referenceData }: UnplannedReportCreateProps) {
    const { can } = usePermissions();
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;

    const departmentId = user?.department_id;
    const workCenterId = user?.work_center_id;

    const lowPriority = referenceData.priorities.data.find((priority) => priority.code === 'LOW');

    const { data, setData, post, errors, processing, reset, recentlySuccessful } = useForm<Required<UnplannedReportFormData>>({
        title: '',
        description: '',
        unplanned_report_category_id: '',
        unplanned_report_priority_id: lowPriority?.id.toString() ?? '',
        department_id: departmentId?.toString(),
        work_center_id: workCenterId?.toString(),
        equipment_id: '',
        functional_location_id: '',
        unplanned_report_section_id: '',
        unplanned_report_failure_cause_id: '',
        unplanned_report_equipment_type_id: '',
        mark_as_completed: true,
        shift_id: referenceData.defaultShift ? referenceData.defaultShift?.id.toString() : '',
        activity_date: getCurrentDate(),
        cause: '',
        action_taken: '',
        notes: '',
        technician_ids: [String(user.id)],
        images: [],
        breakdown_started_at: '',
        work_started_at: '',
        work_completed_at: '',
        machine_started_at: '',
        returned_to_service_at: '',
        remarks: '',
        machine_id: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('unplanned-reports.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <FormLayout moduleKey="UNPLANNED_REPORT" mode="create" className="w-full max-w-xl lg:max-w-6xl">
                <UnplannedReportForm
                    data={data}
                    setData={setData}
                    buttonLabel="Submit"
                    canSubmit={can.store_unplannedreport}
                    errors={errors}
                    processing={processing}
                    recentlySuccessful={recentlySuccessful}
                    submit={submit}
                    referenceData={referenceData}
                    functionalLocation={null}
                    equipment={null}
                />
            </FormLayout>
        </AppLayout>
    );
}
