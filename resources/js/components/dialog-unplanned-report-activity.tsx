import PhotoInput from '@/components/photo-input';
import RequiredLabel from '@/components/required-label';

import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import { useImageCompressor } from '@/hooks/use-image-compressor';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn, handleImageUploadHelper } from '@/lib/utils';

import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { Shift, UnplannedReport, UnplannedReportActivity, User } from '@/types';

import { useForm } from '@inertiajs/react';
import { Check, ListChecks } from 'lucide-react';

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Checkbox } from './ui/checkbox';

interface DialogAddUnplannedReportActivityProps extends UnplannedReportCreateProps {
    unplannedReport: UnplannedReport;
    open: boolean;
    mode: DialogMode;
    onOpenChange: (open: boolean) => void;
    activity?: UnplannedReportActivity | null;
}

interface AddUnplannedReportActivityFormData {
    activity_date: string;
    shift_id: string;
    cause: string;
    action_taken: string;
    notes: string;
    technician_ids: string[];
    images: File[] | null;
    mark_as_completed: boolean;
    mode: 'create' | 'edit';
}

type DialogMode = 'create' | 'edit';

export default function DialogUnplannedReportActivity({
    open,
    onOpenChange,
    mode,
    referenceData,
    unplannedReport,
    activity,
}: DialogAddUnplannedReportActivityProps) {
    const shifts = referenceData.shifts.data ?? [];
    const compressImage = useImageCompressor();
    const isMobile = useIsMobile();
    const [isCompressing, setIsCompressing] = useState(false);
    const [technicianPopoverOpen, setTechnicianPopoverOpen] = useState(false);

    const { data, setData, post, patch, errors, processing, reset } = useForm<AddUnplannedReportActivityFormData>({
        activity_date: activity?.activity_date
            ? new Date(activity?.activity_date).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0],
        shift_id: activity?.shift_id?.toString() ?? referenceData.defaultShift?.id.toString() ?? '',
        cause: activity?.cause ?? '',
        action_taken: activity?.action_taken ?? '',
        notes: activity?.notes ?? '',
        technician_ids: activity?.technicians?.map((technician) => technician.id.toString()) ?? [],
        images: [],
        mark_as_completed: unplannedReport.status?.code === 'COMPLETED',
        mode: mode,
    });

    const selectedTechnicians = data.technician_ids;

    const toggleTechnician = (id: string) => {
        const isSelected = selectedTechnicians.includes(id);

        setData('technician_ids', isSelected ? selectedTechnicians.filter((item) => item !== id) : [...selectedTechnicians, id]);
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleImageUploadHelper({
            e,
            compressFn: compressImage,
            setIsCompressing,
            setData,
            fieldKey: 'images',
        });
    };

    const getInitialData = useCallback(
        (): AddUnplannedReportActivityFormData => ({
            activity_date: activity?.activity_date
                ? new Date(activity?.activity_date).toISOString().split('T')[0]
                : new Date().toISOString().split('T')[0],
            shift_id: activity?.shift_id?.toString() ?? referenceData.defaultShift?.id.toString() ?? '',
            cause: activity?.cause ?? '',
            action_taken: activity?.action_taken ?? '',
            notes: activity?.notes ?? '',
            technician_ids: activity?.technicians?.map((technician) => technician.id.toString()) ?? [],
            images: [],
            mark_as_completed: unplannedReport.status?.code === 'COMPLETED',
            mode: mode,
        }),
        [activity, referenceData.defaultShift?.id, unplannedReport.status?.code, mode],
    );

    useEffect(() => {
        if (!open) return;

        setData(getInitialData());
        setTechnicianPopoverOpen(false);
    }, [getInitialData, open, setData]);

    const submit = (e: FormEvent) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onOpenChange(false);
                reset();
            },
        };

        if (mode === 'create') {
            post(route('unplanned-reports.activities.store', unplannedReport.id), options);
        } else {
            patch(
                route('unplanned-reports.activities.update', {
                    unplannedReport: unplannedReport.id,
                    unplannedReportActivity: activity!.id,
                }),
                options,
            );
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-scroll sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{mode === 'create' ? 'Add Activity' : 'Edit Activity'}</DialogTitle>

                    <DialogDescription>
                        {mode === 'create'
                            ? `Record additional maintenance work for ${unplannedReport.report_no}.`
                            : `Update maintenance activity for ${unplannedReport.report_no}.`}{' '}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div className="space-y-1">
                        <h3 className="text-base font-semibold">Activity Information</h3>

                        <p className="text-muted-foreground text-sm">
                            Record the work performed, technicians involved, and supporting documentation.
                        </p>
                    </div>

                    {/* Activity Date & Shift */}

                    <div className="grid grid-cols-1 gap-2 space-y-4 sm:grid-cols-2 sm:space-y-0">
                        <Field>
                            <FieldLabel htmlFor="activity_date">
                                Activity Date
                                <RequiredLabel />
                            </FieldLabel>

                            <Input
                                id="activity_date"
                                type="date"
                                value={data.activity_date}
                                onChange={(e) => setData('activity_date', e.target.value)}
                                disabled={processing}
                                required
                            />

                            <FieldError>{errors.activity_date}</FieldError>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="shift_id">
                                Shift
                                <RequiredLabel />
                            </FieldLabel>

                            <Select value={data.shift_id} onValueChange={(value) => setData('shift_id', value)} disabled={processing} required>
                                <SelectTrigger id="shift_id">
                                    <SelectValue placeholder="Select shift" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Shifts</SelectLabel>

                                        {shifts.map((shift: Shift) => (
                                            <SelectItem key={shift.id} value={shift.id.toString()}>
                                                {shift.time} - {shift.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <FieldError>{errors.shift_id}</FieldError>
                        </Field>
                    </div>

                    {/* Cause */}

                    <Field>
                        <FieldLabel htmlFor="cause">Cause</FieldLabel>

                        <Textarea
                            id="cause"
                            value={data.cause}
                            onChange={(e) => setData('cause', e.target.value)}
                            placeholder="Describe the cause or reason for the work..."
                            rows={3}
                            disabled={processing}
                        />

                        <FieldError>{errors.cause}</FieldError>
                    </Field>

                    {/* Action Taken */}

                    <Field>
                        <FieldLabel htmlFor="action_taken">
                            Action Taken
                            <RequiredLabel />
                        </FieldLabel>

                        <Textarea
                            id="action_taken"
                            value={data.action_taken}
                            onChange={(e) => setData('action_taken', e.target.value)}
                            placeholder="Describe the work performed..."
                            rows={3}
                            disabled={processing}
                            required
                        />

                        <FieldError>{errors.action_taken}</FieldError>
                    </Field>

                    {/* Notes */}

                    <Field>
                        <FieldLabel htmlFor="notes">Notes</FieldLabel>

                        <Textarea
                            id="notes"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Additional notes..."
                            rows={3}
                            disabled={processing}
                        />

                        <FieldError>{errors.notes}</FieldError>
                    </Field>

                    {/* Technicians */}

                    <Field>
                        <FieldLabel htmlFor="technician_ids">
                            Technicians
                            <RequiredLabel />
                        </FieldLabel>

                        <Popover open={technicianPopoverOpen} onOpenChange={setTechnicianPopoverOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    id="technician_ids"
                                    size="sm"
                                    variant="outline"
                                    className="w-full justify-center"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setTechnicianPopoverOpen(true);
                                    }}
                                    disabled={processing}
                                >
                                    <ListChecks />
                                    Technicians
                                    {selectedTechnicians.length > 0 && (
                                        <Badge variant="secondary" className="ml-1">
                                            {selectedTechnicians.length} Person
                                        </Badge>
                                    )}
                                </Button>
                            </PopoverTrigger>

                            <PopoverContent className="w-62.5 p-0" align="end">
                                <Command>
                                    <CommandInput placeholder="Search technician..." />

                                    <CommandList>
                                        <CommandEmpty>No technician found.</CommandEmpty>

                                        {referenceData.technicians &&
                                            referenceData.technicians.data.map((item: User) => {
                                                const id = String(item.id);
                                                const isSelected = selectedTechnicians.includes(id);

                                                return (
                                                    <CommandItem
                                                        key={id}
                                                        value={item.name}
                                                        onSelect={() => toggleTechnician(id)}
                                                        className="cursor-pointer"
                                                    >
                                                        <Check className={cn('mr-2 h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />

                                                        {item.name}
                                                    </CommandItem>
                                                );
                                            })}
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>

                        <FieldError>{errors.technician_ids}</FieldError>
                    </Field>

                    {/* Photos */}

                    <PhotoInput
                        required={false}
                        variant={isMobile ? 'standard' : 'dropzone'}
                        images={data.images}
                        onFileChange={handleFileChange}
                        error={errors.images}
                        isCompressing={isCompressing}
                        disabled={processing}
                        onRemoveImage={(index: number) => {
                            const newImages = data.images?.filter((_, idx) => idx !== index) ?? null;

                            setData('images', newImages && newImages.length > 0 ? newImages : null);
                        }}
                    />

                    {/* Completion */}
                    <FieldLabel>
                        <Field orientation="horizontal">
                            <Checkbox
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
                                <span>
                                    {unplannedReport.status?.code === 'COMPLETED' && (
                                        <p className="text-sm text-amber-600">
                                            This report is currently completed. Adding an activity will reopen it unless you mark it as completed.
                                        </p>
                                    )}
                                </span>
                            </FieldContent>
                        </Field>
                    </FieldLabel>

                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={processing}>
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={
                                processing ||
                                isCompressing ||
                                !data.action_taken.trim() ||
                                !data.shift_id ||
                                !data.activity_date ||
                                data.technician_ids.length === 0
                            }
                        >
                            {processing ? 'Saving...' : mode === 'create' ? 'Add Activity' : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
