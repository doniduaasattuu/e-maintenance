import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { UnplannedReportFailureCause } from '@/types';
import { Check } from 'lucide-react';

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FilterUnplannedReportCauseProps {
    causes: UnplannedReportFailureCause[];
    standalone?: boolean;
}

export default function FilterUnplannedReportFailureCause({ causes, standalone = false }: FilterUnplannedReportCauseProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('failureCause');

    return standalone ? (
        <Select>
            <SelectTrigger className="min-w-30">
                <SelectValue placeholder="Cause" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Cause of Failure</SelectLabel> <SelectItem value="null">-- All --</SelectItem>
                    {causes.map((item: UnplannedReportFailureCause) => (
                        <SelectItem key={item.code} value={item.code}>
                            {item.name}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    ) : (
        <CommandGroup heading="Cause">
            {causes?.map((failureCause: UnplannedReportFailureCause) => (
                <CommandItem key={failureCause.code} value={failureCause.code} onSelect={toggleValue}>
                    <Check className={cn('mr-2 h-4 w-4', selectedValues.includes(failureCause.code) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate text-nowrap">{failureCause.name}</span>
                </CommandItem>
            ))}
            <p
                onClick={() => handleClearAll('failureCause')}
                className="text-muted-foreground cursor-default p-4 text-right text-sm hover:text-blue-400"
            >
                Reset
            </p>
        </CommandGroup>
    );
}
