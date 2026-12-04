import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { UnplannedReportCategory } from '@/types';
import { Check } from 'lucide-react';

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FilterUnplannedReportCategoryProps {
    categories: UnplannedReportCategory[];
    standalone?: boolean;
}

export default function FilterUnplannedReportCategory({ categories, standalone = false }: FilterUnplannedReportCategoryProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('unplanned-report-category');

    return standalone ? (
        <Select>
            <SelectTrigger className="min-w-55">
                <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Category</SelectLabel>
                    <SelectItem value="null">-- All --</SelectItem>
                    {categories.map((item: UnplannedReportCategory) => (
                        <SelectItem key={item.code} value={item.name}>
                            {item.name}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    ) : (
        <CommandGroup heading="Category">
            {categories?.map((category: UnplannedReportCategory) => (
                <CommandItem key={category.name} value={category.code} onSelect={toggleValue}>
                    <Check className={cn('mr-2 h-4 w-4', selectedValues.includes(category.code) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate text-nowrap">{category.name}</span>
                </CommandItem>
            ))}
            <p
                onClick={() => handleClearAll('unplanned-report-category')}
                className="text-muted-foreground cursor-default p-4 text-right text-sm hover:text-blue-400"
            >
                Reset
            </p>
        </CommandGroup>
    );
}
