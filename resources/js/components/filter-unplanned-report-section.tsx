import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { UnplannedReportSection } from '@/types';
import { Check } from 'lucide-react';

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FilterUnplannedReportSectionProps {
    sections: UnplannedReportSection[];
    standalone?: boolean;
}

export default function FilterUnplannedReportSection({ sections, standalone = false }: FilterUnplannedReportSectionProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('section');

    return standalone ? (
        <Select>
            <SelectTrigger className="min-w-30">
                <SelectValue placeholder="Section" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Section</SelectLabel> <SelectItem value="null">-- All --</SelectItem>
                    {sections.map((item: UnplannedReportSection) => (
                        <SelectItem key={item.code} value={item.code}>
                            {item.name}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    ) : (
        <CommandGroup heading="Section">
            {sections?.map((section: UnplannedReportSection) => (
                <CommandItem key={section.code} value={section.code} onSelect={toggleValue}>
                    <Check className={cn('mr-2 h-4 w-4', selectedValues.includes(section.code) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate text-nowrap">{section.name}</span>
                </CommandItem>
            ))}
            <p onClick={() => handleClearAll('section')} className="text-muted-foreground cursor-default p-4 text-right text-sm hover:text-blue-400">
                Reset
            </p>
        </CommandGroup>
    );
}
