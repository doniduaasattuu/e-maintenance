import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { UnplannedReportStatus } from '@/types';
import { Check } from 'lucide-react';

interface FilterUnplannedReportStatusProps {
    statuses: UnplannedReportStatus[];
}

export default function FilterUnplannedReportStatus({ statuses }: FilterUnplannedReportStatusProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('unplanned-report-status');

    return (
        <CommandGroup heading="Status">
            {statuses?.map((status: UnplannedReportStatus) => (
                <CommandItem key={status.name} value={status.code} onSelect={toggleValue}>
                    <Check className={cn('mr-2 h-4 w-4', selectedValues.includes(status.code) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate text-nowrap">{status.name}</span>
                </CommandItem>
            ))}
            <p
                onClick={() => handleClearAll('unplanned-report-status')}
                className="text-muted-foreground cursor-default p-4 text-right text-sm hover:text-blue-400"
            >
                Reset
            </p>
        </CommandGroup>
    );
}
