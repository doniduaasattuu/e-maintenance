import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useImageCompressor } from '@/hooks/use-image-compressor';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn, handleImageUploadHelper } from '@/lib/utils';
import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { Shift, User } from '@/types';
import { Check, ListChecks } from 'lucide-react';
import React, { ChangeEvent, FormEventHandler, useState } from 'react';
import PhotoInput from '../photo-input';
import RequiredLabel from '../required-label';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '../ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { UnplannedReportFormData } from './unplanned-report-form';

interface UnplannedReportActivityFieldsProps extends UnplannedReportCreateProps {
    data: Required<UnplannedReportFormData>;
    setData: <K extends keyof UnplannedReportFormData>(key: K, value: UnplannedReportFormData[K]) => void;
    errors: Partial<Record<keyof UnplannedReportFormData, string>>;
    processing: boolean;
    submit: FormEventHandler;

    availableTechnicians: User[];
    selectedTechnicians: string[];
    setSelectedTechnicians: React.Dispatch<React.SetStateAction<string[]>>;
    firstIndex?: number;
}

export default function UnplannedReportActivityFields({
    data,
    setData,
    errors,
    processing,
    referenceData,
    availableTechnicians,
    firstIndex = 1,
}: UnplannedReportActivityFieldsProps) {
    const shifts = referenceData.shifts.data ?? [];
    const compressImage = useImageCompressor();
    const [isCompressing, setIsCompressing] = useState<boolean>(false);
    const isMobile = useIsMobile();
    const [open, setOpen] = React.useState(false);

    const selectedTechnicians = data.technician_ids;

    const toggle = (id: string) => {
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

    return (
        <>
            <div className="grid grid-cols-1 gap-2 space-y-4 sm:grid-cols-2 sm:space-y-0">
                <Field>
                    <FieldLabel htmlFor="activity_date">
                        Activity Date
                        <RequiredLabel />
                    </FieldLabel>

                    <Input
                        tabIndex={firstIndex}
                        id="activity_date"
                        type="date"
                        defaultValue={data.activity_date}
                        value={data.activity_date}
                        onChange={(e) => setData('activity_date', e.target.value)}
                        disabled={processing}
                        required
                    />

                    <FieldError>{errors.activity_date}</FieldError>
                </Field>

                <Field>
                    <FieldLabel htmlFor="shift_id">
                        Shift <RequiredLabel />
                    </FieldLabel>

                    <Select disabled={processing} onValueChange={(value) => setData('shift_id', value)} value={data.shift_id} required>
                        <SelectTrigger tabIndex={firstIndex + 1} id="shift_id">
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

            <Field>
                <FieldLabel htmlFor="cause">Cause</FieldLabel>

                <Textarea
                    tabIndex={firstIndex + 2}
                    id="cause"
                    value={data.cause}
                    onChange={(e) => setData('cause', e.target.value)}
                    placeholder="Describe the cause or reason for the work..."
                    rows={3}
                    disabled={processing}
                />

                <FieldError>{errors.cause}</FieldError>
            </Field>

            <Field>
                <FieldLabel htmlFor="action_taken">
                    Action Taken
                    <RequiredLabel />
                </FieldLabel>

                <Textarea
                    tabIndex={firstIndex + 3}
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

            <Field>
                <FieldLabel htmlFor="notes">Notes</FieldLabel>

                <Textarea
                    tabIndex={firstIndex + 4}
                    id="notes"
                    value={data.notes}
                    onChange={(e) => setData('notes', e.target.value)}
                    placeholder="Additional notes..."
                    rows={3}
                    disabled={processing}
                />

                <FieldError>{errors.notes}</FieldError>
            </Field>

            <Field>
                <FieldLabel htmlFor="technician_ids">
                    Technicians
                    <RequiredLabel />
                </FieldLabel>

                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            id="technician_ids"
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                                e.preventDefault();
                                setOpen(true);
                            }}
                            tabIndex={firstIndex + 5}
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

                                {availableTechnicians.map((item: User) => {
                                    const id = String(item.id);
                                    const isSelected = selectedTechnicians.includes(id);

                                    return (
                                        <CommandItem key={id} value={item.name} onSelect={() => toggle(id)} className="cursor-pointer">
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

            <PhotoInput
                required={false}
                variant={isMobile ? 'standard' : 'dropzone'}
                images={data.images}
                onFileChange={handleFileChange}
                error={errors.images}
                isCompressing={isCompressing}
                disabled={processing}
                tabIndex={firstIndex + 6}
                onRemoveImage={(index: number) => {
                    const newImages = data.images?.filter((_, idx) => idx !== index) || null;
                    setData('images', newImages && newImages.length > 0 ? newImages : null);
                }}
            />
        </>
    );
}
