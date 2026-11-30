import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { UnplannedReportPriority } from '@/types';
import { Check } from 'lucide-react';

interface FilterUnplannedReportPriorityProps {
    priorities: UnplannedReportPriority[];
}

export default function FilterUnplannedReportPriority({ priorities }: FilterUnplannedReportPriorityProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('unplanned-report-priority');

    return (
        <CommandGroup heading="Priority">
            {priorities?.map((priority: UnplannedReportPriority) => (
                <CommandItem key={priority.name} value={priority.code} onSelect={toggleValue}>
                    <Check className={cn('mr-2 h-4 w-4', selectedValues.includes(priority.code) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate text-nowrap">{priority.name}</span>
                </CommandItem>
            ))}
            <p
                onClick={() => handleClearAll('unplanned-report-priority')}
                className="text-muted-foreground cursor-default p-4 text-right text-sm hover:text-blue-400"
            >
                Reset
            </p>
        </CommandGroup>
    );
}
