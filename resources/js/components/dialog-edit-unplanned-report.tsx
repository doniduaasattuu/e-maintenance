import ButtonSubmit from '@/components/button-submit';
import RequiredLabel from '@/components/required-label';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import EquipmentSelect from '@/components/equipment-select';
import FunctionalLocationSelect from '@/components/functional-location-select';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

import { Equipment, FunctionalLocation, UnplannedReport } from '@/types';
import { useForm } from '@inertiajs/react';
import { Dispatch, FormEvent, SetStateAction, useEffect, useState } from 'react';

import { toDatetimeLocal } from '@/lib/utils';
import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';

interface DialogEditUnplannedReportProps extends UnplannedReportCreateProps {
    report: UnplannedReport;
    open: boolean;
    onOpenChange: Dispatch<SetStateAction<boolean>>;
    functionalLocation: FunctionalLocation | null | undefined;
    equipment: Equipment | null | undefined;
}

type EditUnplannedReportFormData = {
    title: string;
    description: string;
    unplanned_report_category_id: string;
    unplanned_report_priority_id: string;
    department_id: string;
    work_center_id: string;
    equipment_id: string;
    functional_location_id: string;
    unplanned_report_section_id: string;
    unplanned_report_failure_cause_id: string;
    unplanned_report_equipment_type_id: string;
    machine_id: string;
    breakdown_started_at: string;
    work_started_at: string;
    work_completed_at: string;
    machine_started_at: string;
    returned_to_service_at: string;
    remarks: string;
};

export default function DialogEditUnplannedReport({
    report,
    open,
    onOpenChange,
    referenceData,
    functionalLocation,
    equipment,
}: DialogEditUnplannedReportProps) {
    const categories = referenceData?.categories?.data ?? [];
    const priorities = referenceData?.priorities?.data ?? [];
    const departments = referenceData?.departments?.data ?? [];
    const workCenters = referenceData?.workCenters?.data ?? [];
    const sections = referenceData?.sections?.data ?? [];
    const causes = referenceData?.causes?.data ?? [];
    const equipmentTypes = referenceData?.equipmentTypes?.data ?? [];
    const machines = referenceData?.machines?.data ?? [];

    const breakdown = categories.find((category) => category.code == 'BREAKDOWN');
    const [isBreakdown, setIsBreakdown] = useState<boolean>(false);

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm<EditUnplannedReportFormData>({
        title: report?.title,
        description: report?.description ?? '',
        unplanned_report_priority_id: report?.unplanned_report_priority_id?.toString() ?? '',
        unplanned_report_category_id: report?.unplanned_report_category_id?.toString() ?? '',
        department_id: report?.department_id?.toString() ?? '',
        work_center_id: report?.work_center_id?.toString() ?? '',
        machine_id: report?.machine_id?.toString() ?? '',
        equipment_id: report?.equipment_id?.toString() ?? '',
        functional_location_id: report?.functional_location_id?.toString() ?? '',
        unplanned_report_section_id: report?.unplanned_report_section_id?.toString() ?? '',
        unplanned_report_failure_cause_id: report?.unplanned_report_failure_cause_id?.toString() ?? '',
        unplanned_report_equipment_type_id: report?.unplanned_report_equipment_type_id?.toString() ?? '',

        breakdown_started_at: toDatetimeLocal(report?.breakdown?.breakdown_started_at),
        work_started_at: toDatetimeLocal(report?.breakdown?.work_started_at),
        work_completed_at: toDatetimeLocal(report?.breakdown?.work_completed_at),
        machine_started_at: toDatetimeLocal(report?.breakdown?.machine_started_at),
        returned_to_service_at: toDatetimeLocal(report?.breakdown?.returned_to_service_at),
        remarks: report?.breakdown?.remarks ?? '',
    });

    useEffect(() => {
        if (open) {
            setData({
                title: report?.title,
                description: report?.description ?? '',
                unplanned_report_category_id: report?.unplanned_report_category_id?.toString() ?? '',
                unplanned_report_priority_id: report?.unplanned_report_priority_id?.toString() ?? '',
                unplanned_report_section_id: report?.unplanned_report_section_id?.toString() ?? '',
                unplanned_report_failure_cause_id: report?.unplanned_report_failure_cause_id?.toString() ?? '',
                unplanned_report_equipment_type_id: report?.unplanned_report_equipment_type_id?.toString() ?? '',

                machine_id: report?.machine_id?.toString() ?? '',

                breakdown_started_at: toDatetimeLocal(report?.breakdown?.breakdown_started_at),
                work_started_at: toDatetimeLocal(report?.breakdown?.work_started_at),
                work_completed_at: toDatetimeLocal(report?.breakdown?.work_completed_at),
                machine_started_at: toDatetimeLocal(report?.breakdown?.machine_started_at),
                returned_to_service_at: toDatetimeLocal(report?.breakdown?.returned_to_service_at),
                remarks: report?.breakdown?.remarks ?? '',

                department_id: report?.department_id?.toString() ?? '',
                work_center_id: report?.work_center_id?.toString() ?? '',
                equipment_id: report?.equipment_id?.toString() ?? '',
                functional_location_id: report?.functional_location_id?.toString() ?? '',
            });
        }
    }, [open, report, setData]);

    useEffect(() => {
        if (breakdown?.id.toString() == data.unplanned_report_category_id) {
            setIsBreakdown(true);
        } else {
            setIsBreakdown(false);
            setData('breakdown_started_at', '');
            setData('work_started_at', '');
            setData('work_completed_at', '');
            setData('machine_started_at', '');
            setData('returned_to_service_at', '');
            setData('remarks', '');
        }
    }, [breakdown?.id, data.unplanned_report_category_id, setData]);

    const submit = (e: FormEvent) => {
        e.preventDefault();

        patch(route('unplanned-reports.update', report.id), {
            preserveScroll: true,
            onSuccess: () => {
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Unplanned Report</DialogTitle>
                    <DialogDescription>Update the report information. Activity records are managed separately.</DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div className="space-y-1">
                        <h3 className="text-base font-semibold">Report Information</h3>
                        <p className="text-muted-foreground text-sm">Update details of the unplanned maintenance work.</p>
                    </div>

                    <Field>
                        <FieldLabel htmlFor="edit-title">
                            Work Description
                            <RequiredLabel />
                        </FieldLabel>

                        <Input
                            tabIndex={1}
                            id="edit-title"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Cleaning scanner"
                            required
                            disabled={processing}
                        />

                        <FieldError>{errors.title}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="edit-description">Description</FieldLabel>

                        <Textarea
                            tabIndex={2}
                            id="edit-description"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Additional information about the unplanned work..."
                            disabled={processing}
                            rows={3}
                        />

                        <FieldError>{errors.description}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="edit-category">
                            Category
                            <RequiredLabel />
                        </FieldLabel>

                        <Select
                            value={data.unplanned_report_category_id}
                            onValueChange={(value) => setData('unplanned_report_category_id', value)}
                            disabled={processing}
                        >
                            <SelectTrigger tabIndex={3} id="edit-category" className="truncate">
                                <SelectValue placeholder="Select a category" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Categories</SelectLabel>

                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={category.id.toString()}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <FieldError>{errors.unplanned_report_category_id}</FieldError>
                    </Field>

                    {isBreakdown && (
                        <Card className="bg-sidebar">
                            <CardContent className="space-y-4 p-4">
                                <Field>
                                    <FieldLabel htmlFor="breakdown_started_at">
                                        Breakdown Started At
                                        <RequiredLabel />
                                    </FieldLabel>

                                    <Input
                                        tabIndex={4}
                                        id="breakdown_started_at"
                                        type="datetime-local"
                                        value={data.breakdown_started_at}
                                        onChange={(e) => setData('breakdown_started_at', e.target.value)}
                                        disabled={processing}
                                        className="bg-background"
                                        aria-invalid={!!errors.breakdown_started_at}
                                    />

                                    {errors.breakdown_started_at ? (
                                        <FieldError>{errors.breakdown_started_at}</FieldError>
                                    ) : (
                                        <FieldDescription className="text-xs">Waktu aktual saat mesin berhenti beroperasi.</FieldDescription>
                                    )}
                                </Field>

                                <div className="grid grid-cols-1 space-y-4 sm:grid-cols-2 sm:gap-2 sm:space-y-0">
                                    <Field>
                                        <FieldLabel htmlFor="work_started_at">Work Started At</FieldLabel>

                                        <Input
                                            tabIndex={5}
                                            id="work_started_at"
                                            type="datetime-local"
                                            value={data.work_started_at}
                                            onChange={(e) => setData('work_started_at', e.target.value)}
                                            disabled={processing}
                                            className="bg-background"
                                            aria-invalid={!!errors.work_started_at}
                                        />

                                        {errors.work_started_at ? (
                                            <FieldError>{errors.work_started_at}</FieldError>
                                        ) : (
                                            <FieldDescription className="text-xs">Waktu aktual saat perbaikan dimulai.</FieldDescription>
                                        )}
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="work_completed_at">Work Completed At</FieldLabel>

                                        <Input
                                            tabIndex={6}
                                            id="work_completed_at"
                                            type="datetime-local"
                                            value={data.work_completed_at}
                                            onChange={(e) => setData('work_completed_at', e.target.value)}
                                            disabled={processing}
                                            className="bg-background"
                                            aria-invalid={!!errors.work_completed_at}
                                        />

                                        {errors.work_completed_at ? (
                                            <FieldError>{errors.work_completed_at}</FieldError>
                                        ) : (
                                            <FieldDescription className="text-xs">Waktu aktual saat perbaikan selesai.</FieldDescription>
                                        )}
                                    </Field>
                                </div>

                                <div className="grid grid-cols-1 space-y-4 sm:grid-cols-2 sm:gap-2 sm:space-y-0">
                                    <Field>
                                        <FieldLabel htmlFor="machine_started_at">Machine Started At</FieldLabel>

                                        <Input
                                            tabIndex={7}
                                            id="machine_started_at"
                                            type="datetime-local"
                                            value={data.machine_started_at}
                                            onChange={(e) => setData('machine_started_at', e.target.value)}
                                            disabled={processing}
                                            className="bg-background"
                                            aria-invalid={!!errors.machine_started_at}
                                        />

                                        {errors.machine_started_at ? (
                                            <FieldError>{errors.machine_started_at}</FieldError>
                                        ) : (
                                            <FieldDescription className="text-xs">Waktu aktual saat mesin mulai dijalankan.</FieldDescription>
                                        )}
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="returned_to_service_at">Normal Operation At</FieldLabel>

                                        <Input
                                            tabIndex={8}
                                            id="returned_to_service_at"
                                            type="datetime-local"
                                            value={data.returned_to_service_at}
                                            onChange={(e) => setData('returned_to_service_at', e.target.value)}
                                            disabled={processing}
                                            className="bg-background"
                                            aria-invalid={!!errors.returned_to_service_at}
                                        />

                                        {errors.returned_to_service_at ? (
                                            <FieldError>{errors.returned_to_service_at}</FieldError>
                                        ) : (
                                            <FieldDescription className="text-xs">Waktu aktual saat mesin mulai beroperasi.</FieldDescription>
                                        )}
                                    </Field>
                                </div>

                                <Field>
                                    <FieldLabel htmlFor="remarks">Breakdown Remarks</FieldLabel>

                                    <Textarea
                                        tabIndex={9}
                                        id="remarks"
                                        value={data.remarks}
                                        onChange={(e) => setData('remarks', e.target.value)}
                                        placeholder="Additional information about the breakdown work..."
                                        disabled={processing}
                                        rows={3}
                                    />

                                    <FieldError>{errors.remarks}</FieldError>
                                </Field>
                            </CardContent>
                        </Card>
                    )}

                    <Field>
                        <FieldLabel htmlFor="edit-priority">
                            Priority
                            <RequiredLabel />
                        </FieldLabel>

                        <Select
                            value={data.unplanned_report_priority_id}
                            onValueChange={(value) => setData('unplanned_report_priority_id', value)}
                            disabled={processing}
                        >
                            <SelectTrigger tabIndex={10} id="edit-priority" className="truncate">
                                <SelectValue placeholder="Select a priority" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Priorities</SelectLabel>

                                    {priorities.map((priority) => (
                                        <SelectItem key={priority.id} value={priority.id.toString()}>
                                            {priority.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <FieldError>{errors.unplanned_report_priority_id}</FieldError>
                    </Field>

                    <div className="grid grid-cols-1 space-y-4 sm:grid-cols-2 sm:gap-2 sm:space-y-0">
                        <Field>
                            <FieldLabel htmlFor="unplanned_report_section_id">
                                Section
                                <RequiredLabel />
                            </FieldLabel>

                            <Select
                                disabled={processing}
                                onValueChange={(value) => setData('unplanned_report_section_id', value)}
                                value={data.unplanned_report_section_id}
                            >
                                <SelectTrigger tabIndex={11} id="unplanned_report_section_id" className="truncate">
                                    <SelectValue placeholder="Select section" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Sections</SelectLabel>

                                        {sections.map((section) => (
                                            <SelectItem key={section.id} value={section.id.toString()}>
                                                {section.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <FieldError>{errors.unplanned_report_section_id}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="unplanned_report_failure_cause_id">
                                Cause of Failure
                                {isBreakdown && <RequiredLabel />}
                            </FieldLabel>

                            <Select
                                disabled={processing}
                                onValueChange={(value) => setData('unplanned_report_failure_cause_id', value)}
                                value={data.unplanned_report_failure_cause_id}
                            >
                                <SelectTrigger tabIndex={12} id="unplanned_report_failure_cause_id" className="truncate">
                                    <SelectValue placeholder="Select failure cause" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Failure causes</SelectLabel>

                                        {causes.map((cause) => (
                                            <SelectItem key={cause.id} value={cause.id.toString()}>
                                                {cause.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <FieldError>{errors.unplanned_report_failure_cause_id}</FieldError>
                        </Field>
                    </div>

                    <Field>
                        <FieldLabel htmlFor="machine_id">
                            Machine
                            <RequiredLabel />
                        </FieldLabel>

                        <Select disabled={processing} onValueChange={(value) => setData('machine_id', value)} value={data.machine_id}>
                            <SelectTrigger tabIndex={13} id="machine_id" className="truncate">
                                <SelectValue placeholder="Select a machine" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel className="text-muted-foreground">Machine</SelectLabel>

                                    {machines.map((machine) => (
                                        <SelectItem key={machine.id} value={machine.id.toString()}>
                                            {machine.code}
                                            <Badge variant="secondary" className="text-muted-foreground">
                                                {machine.name}
                                            </Badge>
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <FieldError>{errors.machine_id}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="unplanned_report_equipment_type_id">
                            Equipment Type
                            <RequiredLabel />
                        </FieldLabel>

                        <Select
                            disabled={processing}
                            onValueChange={(value) => setData('unplanned_report_equipment_type_id', value)}
                            value={data.unplanned_report_equipment_type_id}
                        >
                            <SelectTrigger tabIndex={14} id="unplanned_report_equipment_type_id" className="truncate">
                                <SelectValue placeholder="Select equipment type" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Equipment types</SelectLabel>

                                    {equipmentTypes.map((type) => (
                                        <SelectItem key={type.id} value={type.id.toString()}>
                                            {type.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <FieldError>{errors.unplanned_report_equipment_type_id}</FieldError>
                    </Field>

                    <div className="grid grid-cols-1 gap-2 space-y-4 sm:grid-cols-2 sm:space-y-0">
                        <Field>
                            <FieldLabel htmlFor="edit-department">Department</FieldLabel>

                            <Select value={data.department_id} onValueChange={(value) => setData('department_id', value)} disabled={processing}>
                                <SelectTrigger tabIndex={15} id="edit-department" className="truncate">
                                    <SelectValue placeholder="Select department" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Departments</SelectLabel>

                                        {departments.map((department) => (
                                            <SelectItem key={department.id} value={department.id.toString()}>
                                                {department.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <FieldError>{errors.department_id}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="edit-work-center">Work Center</FieldLabel>

                            <Select value={data.work_center_id} onValueChange={(value) => setData('work_center_id', value)} disabled={processing}>
                                <SelectTrigger tabIndex={16} id="edit-work-center" className="truncate">
                                    <SelectValue placeholder="Select work center" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Work Centers</SelectLabel>

                                        {workCenters.map((workCenter) => (
                                            <SelectItem key={workCenter.id} value={workCenter.id.toString()}>
                                                {workCenter.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <FieldError>{errors.work_center_id}</FieldError>
                        </Field>
                    </div>

                    <div className="grid grid-cols-1 gap-2 space-y-4 sm:grid-cols-2 sm:space-y-0">
                        <Field>
                            <FieldLabel htmlFor="edit-functional-location">Functional Location</FieldLabel>

                            <FunctionalLocationSelect
                                tabIndex={17}
                                value={data.functional_location_id}
                                processing={processing}
                                recentlySuccessful={recentlySuccessful}
                                id="edit-functional-location"
                                currentValue={functionalLocation}
                                onChange={(value) => setData('functional_location_id', value?.toString() ?? '')}
                                placeholder="Select functional location"
                            />

                            <FieldError>{errors.functional_location_id}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="edit-equipment">Equipment</FieldLabel>

                            <EquipmentSelect
                                tabIndex={18}
                                value={data.equipment_id}
                                processing={processing}
                                recentlySuccessful={recentlySuccessful}
                                id="edit-equipment"
                                currentValue={equipment}
                                onChange={(value) => setData('equipment_id', value?.toString() ?? '')}
                                functionalLocationId={data.functional_location_id}
                            />

                            <FieldError>{errors.equipment_id}</FieldError>
                        </Field>
                    </div>

                    <DialogFooter>
                        <ButtonSubmit
                            tabIndex={19}
                            processing={processing}
                            label="Save Changes"
                            disabled={
                                processing ||
                                data.title.trim() === '' ||
                                !data.unplanned_report_category_id ||
                                !data.unplanned_report_priority_id ||
                                !data.unplanned_report_section_id ||
                                !data.machine_id ||
                                (!data.breakdown_started_at && isBreakdown) ||
                                (!data.unplanned_report_failure_cause_id && isBreakdown) ||
                                !data.unplanned_report_equipment_type_id
                            }
                            recentlySuccessful={recentlySuccessful}
                            successMessage="Unplanned report updated successfully."
                        />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
