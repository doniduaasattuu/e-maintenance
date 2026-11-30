import { CommandGroup, CommandItem } from '@/components/ui/command';
import { useFilterParam } from '@/hooks/use-filter-param';
import { cn } from '@/lib/utils';
import { UnplannedReportCategory } from '@/types';
import { Check } from 'lucide-react';

interface FilterUnplannedReportCategoryProps {
    categories: UnplannedReportCategory[];
}

export default function FilterUnplannedReportCategory({ categories }: FilterUnplannedReportCategoryProps) {
    const { selectedValues, toggleValue, handleClearAll } = useFilterParam('unplanned-report-category');

    return (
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
