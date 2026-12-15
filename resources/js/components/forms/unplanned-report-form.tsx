import ButtonSubmit from '@/components/button-submit';
import RequiredLabel from '@/components/required-label';
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { Equipment, FunctionalLocation, UnplannedReportPriority } from '@/types';
import React, { FormEventHandler } from 'react';
import EquipmentSelect from '../equipment-select';
import FunctionalLocationSelect from '../functional-location-select';
import { Badge } from '../ui/badge';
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
    const categories = referenceData.categories.data ?? [];
    const priorities = referenceData.priorities.data ?? [];
    const departments = referenceData.departments.data ?? [];
    const workCenters = referenceData.workCenters.data ?? [];
    const sections = referenceData.sections.data ?? [];
    const causes = referenceData.causes.data ?? [];
    const equipmentTypes = referenceData.equipmentTypes.data ?? [];

    const [selectedTechnicians, setSelectedTechnicians] = React.useState<string[]>([]);

    const selectedPriority = priorities.find((priority) => priority.id.toString() === data.unplanned_report_priority_id);

    const priorityBadgeStyles: Record<string, string> = {
        LOW: 'bg-muted text-muted-foreground',
        MEDIUM: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
        HIGH: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
        CRITICAL: 'bg-red-500/10 text-red-600 dark:text-red-400',
    };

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

                    <div className="grid grid-cols-1 space-y-4 sm:grid-cols-2 sm:gap-2 sm:space-y-0">
                        <Field>
                            <FieldLabel htmlFor="unplanned_report_section_id">Section</FieldLabel>

                            <Select
                                disabled={processing}
                                onValueChange={(value) => setData('unplanned_report_section_id', value)}
                                value={data.unplanned_report_section_id}
                            >
                                <SelectTrigger tabIndex={4} id="unplanned_report_section_id" className="truncate">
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
                            <FieldLabel htmlFor="unplanned_report_failure_cause_id">Cause of Failure</FieldLabel>

                            <Select
                                disabled={processing}
                                onValueChange={(value) => setData('unplanned_report_failure_cause_id', value)}
                                value={data.unplanned_report_failure_cause_id}
                            >
                                <SelectTrigger tabIndex={5} id="unplanned_report_failure_cause_id" className="truncate">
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
                        <FieldLabel htmlFor="unplanned_report_equipment_type_id">Equipment Type</FieldLabel>

                        <Select
                            disabled={processing}
                            onValueChange={(value) => setData('unplanned_report_equipment_type_id', value)}
                            value={data.unplanned_report_equipment_type_id}
                        >
                            <SelectTrigger tabIndex={6} id="unplanned_report_equipment_type_id" className="truncate">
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
                            <SelectTrigger tabIndex={7} id="unplanned_report_priority_id" className="w-full">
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
                                <SelectTrigger tabIndex={8} id="department_id" className="truncate">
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
                                <SelectTrigger tabIndex={9} id="work_center_id" className="truncate">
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
                                tabIndex={10}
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
                                tabIndex={11}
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
                                tabIndex={12}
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
                        firstIndex={13}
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
                                data.technician_ids.length === 0
                            }
                            tabIndex={20}
                            recentlySuccessful={recentlySuccessful}
                            successMessage={successMessage}
                        />
                    )}
                </div>
            </div>
        </form>
    );
}
