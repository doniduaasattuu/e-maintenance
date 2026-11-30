import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { Shift } from '@/types';
import { Check } from 'lucide-react';

interface FilterShiftProps {
    shifts: Shift[];
}

export default function FilterShift({ shifts }: FilterShiftProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('shift');

    return (
        <CommandGroup heading="Shift">
            {shifts?.map((shift: Shift) => (
                <CommandItem key={shift.name} value={shift.name} onSelect={toggleValue}>
                    <Check className={cn('mr-2 h-4 w-4', selectedValues.includes(shift.name) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate text-nowrap">
                        {shift.name} - {shift.time}
                    </span>
                </CommandItem>
            ))}
            <p onClick={() => handleClearAll('shift')} className="text-muted-foreground cursor-default p-4 text-right text-sm hover:text-blue-400">
                Reset
            </p>
        </CommandGroup>
    );
}
