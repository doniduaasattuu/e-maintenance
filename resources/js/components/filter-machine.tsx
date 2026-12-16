import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { Machine } from '@/types';
import { Check } from 'lucide-react';

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from './ui/badge';

interface FilterMachineProps {
    machines: Machine[];
    standalone?: boolean;
}

export default function FilterMachine({ machines, standalone = false }: FilterMachineProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('machine');

    return standalone ? (
        <Select>
            <SelectTrigger className="min-w-30">
                <SelectValue placeholder="Machine" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Machine</SelectLabel> <SelectItem value="null">-- All --</SelectItem>
                    {machines.map((machine: Machine) => (
                        <SelectItem key={machine.code} value={machine.code}>
                            {machine.code}
                            <Badge variant="secondary" className="text-muted-foreground">
                                {machine.name}
                            </Badge>
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    ) : (
        <CommandGroup heading="Machine">
            {machines?.map((machine: Machine) => (
                <CommandItem key={machine.code} value={machine.code} onSelect={toggleValue}>
                    <Check className={cn('mr-2 h-4 w-4', selectedValues.includes(machine.code) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate text-nowrap">{machine.code}</span>
                    <Badge variant="secondary" className="text-muted-foreground">
                        {machine.name}
                    </Badge>
                </CommandItem>
            ))}
            <p onClick={() => handleClearAll('machine')} className="text-muted-foreground cursor-default p-4 text-right text-sm hover:text-blue-400">
                Reset
            </p>
        </CommandGroup>
    );
}
