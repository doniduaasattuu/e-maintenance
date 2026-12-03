import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

import { UnplannedReport } from '@/types';
import { useForm } from '@inertiajs/react';
import { Dispatch, FormEvent, SetStateAction, useEffect } from 'react';
import { Button } from './ui/button';

interface DialogCompleteUnplannedReportProps {
    report: UnplannedReport;
    open: boolean;
    onOpenChange: Dispatch<SetStateAction<boolean>>;
}

type CompleteUnplannedReportFormData = {
    note: string;
};

export default function DialogCompleteUnplannedReport({ report, open, onOpenChange }: DialogCompleteUnplannedReportProps) {
    const { data, setData, patch, errors, processing, reset, clearErrors } = useForm<CompleteUnplannedReportFormData>({
        note: '',
    });

    useEffect(() => {
        if (open) {
            reset();
            clearErrors();
        }
    }, [open, reset, clearErrors]);

    const submit = (e: FormEvent) => {
        e.preventDefault();

        patch(route('unplanned-reports.complete', report.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Complete Unplanned Report</DialogTitle>

                    <DialogDescription>
                        You are about to mark <span className="text-foreground font-semibold">{report.report_no}</span> as completed. This action will
                        update the report status and record the status history.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <Field>
                        <FieldLabel htmlFor="note">Completion Note</FieldLabel>

                        <Textarea
                            id="note"
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                            placeholder="Describe the completion details..."
                            disabled={processing}
                            rows={3}
                        />

                        <FieldError>{errors.note}</FieldError>
                    </Field>

                    <DialogFooter className="gap-2">
                        <Button size="sm" type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={processing}>
                            Cancel
                        </Button>

                        <Button size="sm" type="submit" disabled={processing}>
                            {processing ? 'Completing...' : 'Complete Report'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
