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
import { Shift, UnplannedReport, User } from '@/types';

import { useForm } from '@inertiajs/react';
import { Check, ListChecks } from 'lucide-react';

import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Checkbox } from './ui/checkbox';

interface DialogAddUnplannedReportActivityProps extends UnplannedReportCreateProps {
    unplannedReport: UnplannedReport;
    open: boolean;
    onOpenChange: (open: boolean) => void;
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
}

function getCurrentDate(): string {
    return new Date().toISOString().split('T')[0];
}

export default function DialogAddUnplannedReportActivity({
    open,
    onOpenChange,
    referenceData,
    unplannedReport,
}: DialogAddUnplannedReportActivityProps) {
    const shifts = referenceData.shifts.data ?? [];

    const compressImage = useImageCompressor();
    const isMobile = useIsMobile();

    const [isCompressing, setIsCompressing] = useState(false);
    const [technicianPopoverOpen, setTechnicianPopoverOpen] = useState(false);

    const { data, setData, post, errors, processing, reset } = useForm<AddUnplannedReportActivityFormData>({
        activity_date: getCurrentDate(),
        shift_id: referenceData.defaultShift?.id.toString() ?? '',
        cause: '',
        action_taken: '',
        notes: '',
        technician_ids: [],
        images: [],
        mark_as_completed: true,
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

    useEffect(() => {
        if (open) {
            reset();

            setData({
                activity_date: getCurrentDate(),
                shift_id: referenceData.defaultShift?.id.toString() ?? '',
                cause: '',
                action_taken: '',
                notes: '',
                technician_ids: [],
                images: [],
                mark_as_completed: true,
            });
        }
    }, [open, referenceData.defaultShift?.id, reset, setData]);

    const submit = (e: FormEvent) => {
        e.preventDefault();

        post(route('unplanned-reports.activities.store', unplannedReport.id), {
            preserveScroll: true,
            onSuccess: () => {
                onOpenChange(false);
                reset();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Add Activity</DialogTitle>

                    <DialogDescription>
                        Record additional maintenance work for <span className="text-foreground font-medium">{unplannedReport.report_no}</span>.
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

                    {/*                     
                    <div className="rounded-lg border p-4">
                        <label htmlFor="mark_as_completed" className="flex cursor-pointer items-start gap-3">
                            <input
                                id="mark_as_completed"
                                type="checkbox"
                                checked={data.mark_as_completed}
                                onChange={(e) => setData('mark_as_completed', e.target.checked)}
                                disabled={processing}
                                className="mt-1"
                            />

                            <div className="space-y-2">
                                <p className="text-sm font-medium">Mark as completed</p>

                                <p className="text-muted-foreground text-sm">
                                    If checked, the report status will be set to Completed. Otherwise, it will remain In Progress.
                                </p>

                                {unplannedReport.status?.code === 'COMPLETED' && (
                                    <p className="text-sm text-amber-600">
                                        This report is currently completed. Adding an activity will reopen it unless you mark it as completed.
                                    </p>
                                )}
                            </div>
                        </label>
                    </div> */}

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
                            {processing ? 'Saving...' : 'Add Activity'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
