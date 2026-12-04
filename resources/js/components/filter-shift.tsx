import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { Shift } from '@/types';
import { Check } from 'lucide-react';

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FilterShiftProps {
    shifts: Shift[];
    standalone?: boolean;
}

export default function FilterShift({ shifts, standalone = false }: FilterShiftProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('shift');

    return standalone ? (
        <Select>
            <SelectTrigger className="min-w-30">
                <SelectValue placeholder="Shift" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Shift</SelectLabel> <SelectItem value="null">-- All --</SelectItem>
                    {shifts.map((item: Shift) => (
                        <SelectItem key={item.name} value={item.name}>
                            {item.name}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    ) : (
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
