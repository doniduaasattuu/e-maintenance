import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useIsMobile } from '@/hooks/use-mobile';
import { router, usePage } from '@inertiajs/react';
import {
    endOfMonth,
    endOfQuarter,
    endOfWeek,
    endOfYear,
    format,
    parseISO,
    startOfDay,
    startOfMonth,
    startOfQuarter,
    startOfWeek,
    startOfYear,
    subDays,
    subMonths,
    subQuarters,
    subWeeks,
    subYears,
} from 'date-fns';
import { CalendarIcon, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { DateRange } from 'react-day-picker';
import { ButtonGroup } from './ui/button-group';
import { Calendar } from './ui/calendar';

interface Props {
    /**
     * Enable date range shortcuts.
     */
    showPresets?: boolean;

    /**
     * @deprecated Use showPresets instead.
     */
    today?: boolean;
}

type DatePreset = {
    label: string;
    getRange: (date: Date) => DateRange;
};

const datePresets: {
    label: string;
    options: DatePreset[];
}[] = [
    {
        label: 'Relative Days',
        options: [
            {
                label: 'Today',
                getRange: (date) => ({
                    from: startOfDay(date),
                    to: startOfDay(date),
                }),
            },
            {
                label: 'Yesterday',
                getRange: (date) => ({
                    from: startOfDay(subDays(date, 1)),
                    to: startOfDay(subDays(date, 1)),
                }),
            },
            {
                label: 'Last 7 Days',
                getRange: (date) => ({
                    from: startOfDay(subDays(date, 6)),
                    to: startOfDay(date),
                }),
            },
            {
                label: 'Last 14 Days',
                getRange: (date) => ({
                    from: startOfDay(subDays(date, 13)),
                    to: startOfDay(date),
                }),
            },
            {
                label: 'Last 30 Days',
                getRange: (date) => ({
                    from: startOfDay(subDays(date, 29)),
                    to: startOfDay(date),
                }),
            },
            {
                label: 'Last 90 Days',
                getRange: (date) => ({
                    from: startOfDay(subDays(date, 89)),
                    to: startOfDay(date),
                }),
            },
        ],
    },
    {
        label: 'Week',
        options: [
            {
                label: 'This Week',
                getRange: (date) => ({
                    from: startOfWeek(date, { weekStartsOn: 1 }),
                    to: date,
                }),
            },
            {
                label: 'Last Week',
                getRange: (date) => ({
                    from: startOfWeek(subWeeks(date, 1), { weekStartsOn: 1 }),
                    to: endOfWeek(subWeeks(date, 1), { weekStartsOn: 1 }),
                }),
            },
        ],
    },
    {
        label: 'Month',
        options: [
            {
                label: 'Month to Date',
                getRange: (date) => ({
                    from: startOfMonth(date),
                    to: date,
                }),
            },
            {
                label: 'This Month',
                getRange: (date) => ({
                    from: startOfMonth(date),
                    to: endOfMonth(date),
                }),
            },
            {
                label: 'Last Month',
                getRange: (date) => ({
                    from: startOfMonth(subMonths(date, 1)),
                    to: endOfMonth(subMonths(date, 1)),
                }),
            },
        ],
    },
    {
        label: 'Quarter',
        options: [
            {
                label: 'Quarter to Date',
                getRange: (date) => ({
                    from: startOfQuarter(date),
                    to: date,
                }),
            },
            {
                label: 'This Quarter',
                getRange: (date) => ({
                    from: startOfQuarter(date),
                    to: endOfQuarter(date),
                }),
            },
            {
                label: 'Last Quarter',
                getRange: (date) => ({
                    from: startOfQuarter(subQuarters(date, 1)),
                    to: endOfQuarter(subQuarters(date, 1)),
                }),
            },
        ],
    },
    {
        label: 'Year',
        options: [
            {
                label: 'Year to Date',
                getRange: (date) => ({
                    from: startOfYear(date),
                    to: date,
                }),
            },
            {
                label: 'This Year',
                getRange: (date) => ({
                    from: startOfYear(date),
                    to: endOfYear(date),
                }),
            },
            {
                label: 'Last Year',
                getRange: (date) => ({
                    from: startOfYear(subYears(date, 1)),
                    to: endOfYear(subYears(date, 1)),
                }),
            },
        ],
    },
    {
        label: 'Rolling Period',
        options: [
            {
                label: 'Last 12 Months',
                getRange: (date) => ({
                    from: startOfDay(subMonths(date, 12)),
                    to: startOfDay(date),
                }),
            },
        ],
    },
];

export function DateRangePopover({ showPresets, today }: Props) {
    const isMobile = useIsMobile();
    const { props } = usePage();

    const filters = (
        props as unknown as {
            filters?: { start_date?: string; end_date?: string };
        }
    ).filters;

    const enablePresets = showPresets ?? today ?? false;

    const [date, setDate] = useState<DateRange | undefined>({
        from: filters?.start_date ? parseISO(filters.start_date) : undefined,
        to: filters?.end_date ? parseISO(filters.end_date) : undefined,
    });

    /**
     * Apply date range to URL query parameters.
     */
    const applyDateRange = (range: DateRange) => {
        if (!range.from || !range.to) return;

        setDate(range);

        const searchParams = new URLSearchParams(window.location.search);

        searchParams.set('start_date', format(range.from, 'yyyy-MM-dd'));
        searchParams.set('end_date', format(range.to, 'yyyy-MM-dd'));

        // Reset pagination when filters change.
        if (searchParams.has('page')) {
            searchParams.set('page', '1');
        }

        router.get(window.location.pathname, Object.fromEntries(searchParams.entries()), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSelect = (range: DateRange | undefined) => {
        setDate(range);

        if (range?.from && range?.to) {
            applyDateRange(range);
        }
    };

    const handlePresetSelect = (preset: DatePreset) => {
        const range = preset.getRange(new Date());

        applyDateRange(range);
    };

    const handleResetDate = () => {
        const searchParams = new URLSearchParams(window.location.search);

        searchParams.delete('start_date');
        searchParams.delete('end_date');

        if (searchParams.has('page')) {
            searchParams.set('page', '1');
        }

        router.get(window.location.pathname, Object.fromEntries(searchParams.entries()), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });

        setDate(undefined);
    };

    return (
        <ButtonGroup>
            {enablePresets && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="text-muted-foreground">
                            <ChevronDown />
                        </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="start"
                        sideOffset={6}
                        collisionPadding={12}
                        className="max-h-[min(70dvh,32rem)] w-56 touch-pan-y overflow-y-auto overscroll-contain [webkit-overflow-scrolling:touch]"
                    >
                        {datePresets.map((group, index) => (
                            <div key={group.label}>
                                {index > 0 && <DropdownMenuSeparator />}

                                <DropdownMenuLabel className="bg-popover sticky top-0 z-10">{group.label}</DropdownMenuLabel>

                                <DropdownMenuGroup>
                                    {group.options.map((preset) => (
                                        <DropdownMenuItem
                                            key={preset.label}
                                            onSelect={() => handlePresetSelect(preset)}
                                            className="min-h-9 cursor-pointer"
                                        >
                                            {preset.label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuGroup>
                            </div>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}

            <Popover>
                <PopoverTrigger asChild>
                    <Button size="sm" variant="outline" id="date-picker-range" className="text-muted-foreground justify-start px-2.5 font-normal">
                        <CalendarIcon />

                        {!isMobile &&
                            (date?.from ? (
                                date.to ? (
                                    <>
                                        {format(date.from, 'LLL dd, y')} - {format(date.to, 'LLL dd, y')}
                                    </>
                                ) : (
                                    format(date.from, 'LLL dd, y')
                                )
                            ) : (
                                <span>Pick a date</span>
                            ))}
                    </Button>
                </PopoverTrigger>

                <PopoverContent className={`w-auto p-0 ${isMobile ? 'mx-4' : ''}`} align={isMobile ? 'center' : 'start'}>
                    <div className="flex flex-col">
                        <Calendar
                            mode="range"
                            defaultMonth={date?.from}
                            selected={date}
                            onSelect={handleSelect}
                            numberOfMonths={isMobile ? 1 : 2}
                            className="w-60 md:w-120"
                        />

                        <button
                            type="button"
                            onClick={handleResetDate}
                            className="text-muted-foreground z-20 w-full cursor-pointer p-4 pt-0 text-right text-sm hover:text-blue-400"
                        >
                            Reset
                        </button>
                    </div>
                </PopoverContent>
            </Popover>
        </ButtonGroup>
    );
}
