import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { UnplannedReportEquipmentType } from '@/types';
import { Check } from 'lucide-react';

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FilterUnplannedReportEquipmentTypeProps {
    equipmentTypes: UnplannedReportEquipmentType[];
    standalone?: boolean;
}

export default function FilterUnplannedReportEquipmentType({ equipmentTypes, standalone = false }: FilterUnplannedReportEquipmentTypeProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('equipmentType');

    return standalone ? (
        <Select>
            <SelectTrigger className="min-w-30">
                <SelectValue placeholder="Equipment Type" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Equipment Type</SelectLabel> <SelectItem value="null">-- All --</SelectItem>
                    {equipmentTypes.map((equipmentType: UnplannedReportEquipmentType) => (
                        <SelectItem key={equipmentType.code} value={equipmentType.code}>
                            {equipmentType.name}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    ) : (
        <CommandGroup heading="Equipment Type">
            {equipmentTypes?.map((equipmentType: UnplannedReportEquipmentType) => (
                <CommandItem key={equipmentType.code} value={equipmentType.code} onSelect={toggleValue}>
                    <Check className={cn('mr-2 h-4 w-4', selectedValues.includes(equipmentType.code) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate text-nowrap">{equipmentType.name}</span>
                </CommandItem>
            ))}
            <p
                onClick={() => handleClearAll('equipmentType')}
                className="text-muted-foreground cursor-default p-4 text-right text-sm hover:text-blue-400"
            >
                Reset
            </p>
        </CommandGroup>
    );
}
