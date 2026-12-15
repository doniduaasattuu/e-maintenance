import ButtonSubmit from '@/components/button-submit';
import RequiredLabel from '@/components/required-label';

import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import EquipmentSelect from '@/components/equipment-select';
import FunctionalLocationSelect from '@/components/functional-location-select';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

import { Equipment, FunctionalLocation, UnplannedReport } from '@/types';
import { useForm } from '@inertiajs/react';
import { Dispatch, FormEvent, SetStateAction, useEffect } from 'react';

import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';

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
};

export default function DialogEditUnplannedReport({
    report,
    open,
    onOpenChange,
    referenceData,
    functionalLocation,
    equipment,
}: DialogEditUnplannedReportProps) {
    const categories = referenceData.categories.data ?? [];
    const priorities = referenceData.priorities.data ?? [];
    const departments = referenceData.departments.data ?? [];
    const workCenters = referenceData.workCenters.data ?? [];
    const sections = referenceData.sections.data ?? [];
    const causes = referenceData.causes.data ?? [];
    const equipmentTypes = referenceData.equipmentTypes.data ?? [];

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm<EditUnplannedReportFormData>({
        title: report.title,
        description: report.description ?? '',
        unplanned_report_priority_id: report.unplanned_report_priority_id?.toString() ?? '',
        unplanned_report_category_id: report.unplanned_report_category_id?.toString() ?? '',
        department_id: report.department_id?.toString() ?? '',
        work_center_id: report.work_center_id?.toString() ?? '',
        equipment_id: report.equipment_id?.toString() ?? '',
        functional_location_id: report.functional_location_id?.toString() ?? '',
        unplanned_report_section_id: report.unplanned_report_section_id?.toString() ?? '',
        unplanned_report_failure_cause_id: report.unplanned_report_failure_cause_id?.toString() ?? '',
        unplanned_report_equipment_type_id: report.unplanned_report_equipment_type_id?.toString() ?? '',
    });

    useEffect(() => {
        if (open) {
            setData({
                title: report.title,
                description: report.description ?? '',
                unplanned_report_category_id: report.unplanned_report_category_id?.toString() ?? '',
                unplanned_report_priority_id: report.unplanned_report_priority_id?.toString() ?? '',
                unplanned_report_section_id: report.unplanned_report_section_id?.toString() ?? '',
                unplanned_report_failure_cause_id: report.unplanned_report_failure_cause_id?.toString() ?? '',
                unplanned_report_equipment_type_id: report.unplanned_report_equipment_type_id?.toString() ?? '',
                department_id: report.department_id?.toString() ?? '',
                work_center_id: report.work_center_id?.toString() ?? '',
                equipment_id: report.equipment_id?.toString() ?? '',
                functional_location_id: report.functional_location_id?.toString() ?? '',
            });
        }
    }, [open, report, setData]);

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
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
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

                    <div className="grid grid-cols-1 gap-2 space-y-4 sm:grid-cols-2 sm:space-y-0">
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
                                <SelectTrigger tabIndex={4} id="edit-priority" className="truncate">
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
                    </div>

                    <div className="grid grid-cols-1 space-y-4 sm:grid-cols-2 sm:gap-2 sm:space-y-0">
                        <Field>
                            <FieldLabel htmlFor="unplanned_report_section_id">Section</FieldLabel>

                            <Select
                                disabled={processing}
                                onValueChange={(value) => setData('unplanned_report_section_id', value)}
                                value={data.unplanned_report_section_id}
                            >
                                <SelectTrigger tabIndex={5} id="unplanned_report_section_id" className="truncate">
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
                                <SelectTrigger tabIndex={6} id="unplanned_report_failure_cause_id" className="truncate">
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
                            <SelectTrigger tabIndex={7} id="unplanned_report_equipment_type_id" className="truncate">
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
                                <SelectTrigger tabIndex={8} id="edit-department" className="truncate">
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
                                <SelectTrigger tabIndex={9} id="edit-work-center" className="truncate">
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
                                tabIndex={10}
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
                                tabIndex={11}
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
                            tabIndex={12}
                            processing={processing}
                            label="Save Changes"
                            disabled={
                                processing || data.title.trim() === '' || !data.unplanned_report_category_id || !data.unplanned_report_priority_id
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
