import ButtonSubmit from '@/components/button-submit';
import RequiredLabel from '@/components/required-label';
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { Equipment, FunctionalLocation, UnplannedReportPriority } from '@/types';
import React, { FormEventHandler, useEffect, useState } from 'react';
import EquipmentSelect from '../equipment-select';
import FunctionalLocationSelect from '../functional-location-select';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import UnplannedReportActivityFields from './unplanned-report-activity-fields';

interface UnplannedReportFormProps extends UnplannedReportCreateProps {
    data: Required<UnplannedReportFormData>;
    setData: <K extends keyof UnplannedReportFormData>(key: K, value: UnplannedReportFormData[K]) => void;
    errors: Partial<Record<keyof UnplannedReportFormData, string>>;
    processing: boolean;
    recentlySuccessful: boolean;
    submit: FormEventHandler;
    canSubmit: boolean;
    buttonLabel: string;
    successMessage?: string;
    functionalLocation: FunctionalLocation | null | undefined;
    equipment: Equipment | null | undefined;
    className?: string;
}

export type UnplannedReportFormData = {
    title: string;
    description: string;
    unplanned_report_category_id: string | undefined;
    unplanned_report_priority_id: string | undefined;
    mark_as_completed: boolean;
    department_id: string | undefined;
    work_center_id: string | undefined;
    equipment_id: string | undefined;
    functional_location_id: string | undefined;
    unplanned_report_section_id: string | undefined;
    unplanned_report_failure_cause_id: string | undefined;
    unplanned_report_equipment_type_id: string | undefined;
    shift_id: string | undefined;
    activity_date: string;
    cause: string;
    action_taken: string;
    notes: string;
    technician_ids: string[];
    images?: File[] | null;

    machine_id?: string | undefined;

    breakdown_started_at: string | undefined;
    work_started_at: string | undefined;
    work_completed_at: string | undefined;
    machine_started_at: string | undefined;
    returned_to_service_at: string | undefined;
    remarks: string | undefined;
};

export default function UnplannedReportForm({
    data,
    setData,
    errors,
    processing,
    recentlySuccessful,
    submit,
    canSubmit,
    buttonLabel,
    successMessage,
    referenceData,
    functionalLocation,
    equipment,
    className,
}: UnplannedReportFormProps) {
    const categories = referenceData?.categories?.data ?? [];
    const priorities = referenceData?.priorities?.data ?? [];
    const departments = referenceData?.departments?.data ?? [];
    const workCenters = referenceData?.workCenters?.data ?? [];
    const sections = referenceData?.sections?.data ?? [];
    const causes = referenceData?.causes?.data ?? [];
    const equipmentTypes = referenceData?.equipmentTypes?.data ?? [];
    const machines = referenceData?.machines?.data ?? [];

    const [selectedTechnicians, setSelectedTechnicians] = React.useState<string[]>([]);

    const selectedPriority = priorities.find((priority) => priority.id.toString() === data.unplanned_report_priority_id);

    const priorityBadgeStyles: Record<string, string> = {
        LOW: 'bg-muted text-muted-foreground',
        MEDIUM: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
        HIGH: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
        CRITICAL: 'bg-red-500/10 text-red-600 dark:text-red-400',
    };

    const breakdown = categories.find((category) => category.code == 'BREAKDOWN');
    const [isBreakdown, setIsBreakdown] = useState<boolean>(false);

    useEffect(() => {
        if (breakdown?.id.toString() == data.unplanned_report_category_id) {
            setIsBreakdown(true);
        } else {
            setIsBreakdown(false);
            setData('breakdown_started_at', undefined);
            setData('work_started_at', undefined);
            setData('work_completed_at', undefined);
            setData('machine_started_at', undefined);
            setData('returned_to_service_at', undefined);
            setData('remarks', undefined);
        }
    }, [breakdown?.id, data.unplanned_report_category_id, setData]);

    return (
        <form onSubmit={submit} className={cn('space-y-4', className)}>
            {/* Report Information */}

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
                <div className="space-y-4">
                    <div className="space-y-1">
                        <h3 className="text-base font-semibold">Report Information</h3>

                        <p className="text-muted-foreground text-sm">Record details of the unplanned maintenance work.</p>
                    </div>

                    <Field>
                        <FieldLabel htmlFor="title">
                            Job Title
                            <RequiredLabel />
                        </FieldLabel>

                        <Input
                            tabIndex={1}
                            id="title"
                            value={data.title}
                            autoFocus
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="e.g. Replace Palm Sensor Guider DG4 PM7"
                            required
                            disabled={processing}
                        />

                        <FieldError>{errors.title}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="description">Description</FieldLabel>

                        <Textarea
                            tabIndex={2}
                            id="description"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Additional information about the unplanned work..."
                            disabled={processing}
                            rows={3}
                        />

                        <FieldError>{errors.description}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="unplanned_report_category_id">
                            Category
                            <RequiredLabel />
                        </FieldLabel>

                        <Select
                            disabled={processing}
                            onValueChange={(value) => setData('unplanned_report_category_id', value)}
                            value={data.unplanned_report_category_id}
                        >
                            <SelectTrigger tabIndex={3} id="unplanned_report_category_id" className="truncate">
                                <SelectValue placeholder="Select a category" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel className="text-muted-foreground">Category</SelectLabel>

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
                        <FieldLabel htmlFor="machine_id">
                            Machine
                            <RequiredLabel />
                        </FieldLabel>

                        <Select disabled={processing} onValueChange={(value) => setData('machine_id', value)} value={data.machine_id}>
                            <SelectTrigger tabIndex={10} id="machine_id" className="truncate">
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
                        <FieldLabel htmlFor="unplanned_report_equipment_type_id">
                            Equipment Type
                            <RequiredLabel />
                        </FieldLabel>

                        <Select
                            disabled={processing}
                            onValueChange={(value) => setData('unplanned_report_equipment_type_id', value)}
                            value={data.unplanned_report_equipment_type_id}
                        >
                            <SelectTrigger tabIndex={13} id="unplanned_report_equipment_type_id" className="truncate">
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

                    <Field>
                        <FieldLabel htmlFor="unplanned_report_priority_id">
                            Priority
                            <RequiredLabel />
                        </FieldLabel>

                        <Select
                            disabled={processing}
                            onValueChange={(value) => setData('unplanned_report_priority_id', value)}
                            value={data.unplanned_report_priority_id}
                        >
                            <SelectTrigger tabIndex={14} id="unplanned_report_priority_id" className="w-full">
                                <SelectValue placeholder="Select a priority" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel className="text-muted-foreground">Priority</SelectLabel>

                                    {priorities.map((priority: UnplannedReportPriority) => (
                                        <SelectItem key={priority.id} value={priority.id.toString()}>
                                            <div className="flex w-full items-center justify-between gap-3">
                                                <span>{priority.name}</span>

                                                <Badge
                                                    variant="secondary"
                                                    className={cn('ml-auto text-xs font-semibold', priorityBadgeStyles[priority.code])}
                                                >
                                                    {priority.weight} Points
                                                </Badge>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        {errors.unplanned_report_priority_id ? (
                            <FieldError>{errors.unplanned_report_priority_id}</FieldError>
                        ) : selectedPriority ? (
                            <FieldDescription className="text-xs leading-relaxed">{selectedPriority.description}</FieldDescription>
                        ) : (
                            <FieldDescription className="text-xs">
                                Select a priority based on the urgency and operational impact of the reported issue.
                            </FieldDescription>
                        )}
                    </Field>

                    <div className="grid grid-cols-1 space-y-4 sm:grid-cols-2 sm:gap-2 sm:space-y-0">
                        <Field>
                            <FieldLabel htmlFor="department_id">Department</FieldLabel>

                            <Select disabled={processing} onValueChange={(value) => setData('department_id', value)} value={data.department_id}>
                                <SelectTrigger tabIndex={15} id="department_id" className="truncate">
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
                            <FieldLabel htmlFor="work_center_id">Work Center</FieldLabel>

                            <Select disabled={processing} onValueChange={(value) => setData('work_center_id', value)} value={data.work_center_id}>
                                <SelectTrigger tabIndex={16} id="work_center_id" className="truncate">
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

                    <div className="grid grid-cols-1 space-y-4 sm:grid-cols-2 sm:gap-2 sm:space-y-0">
                        <Field>
                            <FieldLabel htmlFor="functional_location_id">Funcloc (Area)</FieldLabel>
                            <FunctionalLocationSelect
                                value={data.functional_location_id ?? ''}
                                processing={processing}
                                recentlySuccessful={recentlySuccessful}
                                tabIndex={17}
                                id="functional_location_id"
                                currentValue={functionalLocation}
                                onChange={(val) => setData('functional_location_id', val ? val.toString() : '')}
                                placeholder="Select funcloc"
                            />
                            <FieldError>{errors.functional_location_id}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="equipment_id">Equipment</FieldLabel>
                            <EquipmentSelect
                                value={data.equipment_id ?? ''}
                                processing={processing}
                                recentlySuccessful={recentlySuccessful}
                                tabIndex={18}
                                id="equipment_id"
                                currentValue={equipment}
                                onChange={(val) => setData('equipment_id', val ? val.toString() : '')}
                                functionalLocationId={data.functional_location_id}
                            />
                            <FieldError>{errors.equipment_id}</FieldError>
                        </Field>
                    </div>

                    <FieldLabel>
                        <Field orientation="horizontal">
                            <Checkbox
                                tabIndex={19}
                                id="mark_as_completed"
                                checked={data.mark_as_completed}
                                onCheckedChange={(checked) => setData('mark_as_completed', checked === true)}
                                disabled={processing}
                            />
                            <FieldContent>
                                <FieldTitle>Mark as completed</FieldTitle>
                                <FieldDescription>
                                    If checked, the status will be set to <span className="font-semibold">Completed</span>. Otherwise, the status will
                                    remain <span className="font-semibold">In Progress</span>
                                </FieldDescription>
                            </FieldContent>
                        </Field>
                    </FieldLabel>
                </div>

                {/* Initial Activity */}
                <div className="space-y-4 border-t pt-6 lg:border-t-0 lg:pt-0">
                    <div className="space-y-1">
                        <h3 className="text-base font-semibold">Initial Activity</h3>

                        <p className="text-muted-foreground text-sm">Optionally record the work performed when creating this report.</p>
                    </div>

                    <UnplannedReportActivityFields
                        availableTechnicians={referenceData.technicians.data}
                        selectedTechnicians={selectedTechnicians}
                        setSelectedTechnicians={setSelectedTechnicians}
                        data={data}
                        errors={errors}
                        processing={processing}
                        referenceData={referenceData}
                        setData={setData}
                        submit={submit}
                        firstIndex={20}
                    />

                    {/* Submit */}
                    {canSubmit && (
                        <ButtonSubmit
                            processing={processing}
                            label={buttonLabel}
                            disabled={
                                processing ||
                                data.title.trim() === '' ||
                                !data.unplanned_report_category_id ||
                                !data.unplanned_report_priority_id ||
                                !data.shift_id ||
                                data.action_taken.trim() === '' ||
                                !data.activity_date ||
                                !data.unplanned_report_section_id ||
                                !data.unplanned_report_equipment_type_id ||
                                !data.machine_id ||
                                (!data.breakdown_started_at && isBreakdown) ||
                                (!data.unplanned_report_failure_cause_id && isBreakdown) ||
                                data.technician_ids.length === 0
                            }
                            tabIndex={27}
                            recentlySuccessful={recentlySuccessful}
                            successMessage={successMessage}
                        />
                    )}
                </div>
            </div>
        </form>
    );
}
