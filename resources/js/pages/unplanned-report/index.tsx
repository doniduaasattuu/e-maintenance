import TableUnplannedReport from '@/components/tables/table-unplanned-report';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Leaderboards as LeaderboardsComponent } from '@/components/unplanned-report-dashboard/leaderboards';
import DashboardStats from '@/components/unplanned-report-dashboard/stats';
import AppLayout from '@/layouts/app-layout';
import TableLayout from '@/layouts/table/layout';
import { UI_STRINGS } from '@/lib/ui-strings';
import { BreadcrumbItem, DashboardUnplannedReportStats, Leaderboards, Meta, UnplannedReport } from '@/types';
import { UnplannedReportCreateProps } from './create';

import ButtonAdd from '@/components/button-add';
import { DateRangePopover } from '@/components/date-range-popover';
import Filter from '@/components/filter';
import FilterDepartment from '@/components/filter-department';
import FilterMachine from '@/components/filter-machine';
import FilterShift from '@/components/filter-shift';
import FilterUnplannedReportCategory from '@/components/filter-unplanned-report-category';
import FilterUnplannedReportEquipmentType from '@/components/filter-unplanned-report-equipment-type';
import FilterUnplannedReportFailureCause from '@/components/filter-unplanned-report-failure-cause';
import FilterUnplannedReportPriority from '@/components/filter-unplanned-report-priority';
import FilterUnplannedReportSection from '@/components/filter-unplanned-report-section';
import FilterUnplannedReportStatus from '@/components/filter-unplanned-report-status';
import FilterWithTrashed from '@/components/filter-with-trashed';
import FilterWorkCenter from '@/components/filter-work-center';
import { PerPageSelector } from '@/components/per-page-selector';
import SearchBar from '@/components/search-bar';
import { ButtonGroup } from '@/components/ui/button-group';
import usePermissions from '@/hooks/use-permissions';
import { CommandSeparator } from 'cmdk';
import { useState } from 'react';
const strings = UI_STRINGS;
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: strings.UNPLANNED_REPORT?.plural ?? 'Unplanned Reports',
        href: route('unplanned-reports.index'),
    },
];

interface UnplannedReportProps extends UnplannedReportCreateProps {
    unplannedReports: {
        data: UnplannedReport[];
        meta: Meta;
    };
    filters: {
        query: string;
        per_page: string;
    };
    dashboard: {
        stats: DashboardUnplannedReportStats;
        leaderboards: Leaderboards;
    };
}

export default function UnplannedReportIndex({ unplannedReports, filters, referenceData, dashboard }: UnplannedReportProps) {
    // const items = [
    //     { label: 'Select a fruit', value: null },
    //     { label: 'Apple', value: 'apple' },
    //     { label: 'Banana', value: 'banana' },
    //     { label: 'Blueberry', value: 'blueberry' },
    //     { label: 'Grapes', value: 'grapes' },
    //     { label: 'Pineapple', value: 'pineapple' },
    // ];

    const { can } = usePermissions();
    const [openFilter, setOpenFilter] = useState<boolean>(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <TableLayout moduleKey={'UNPLANNED_REPORT'} className="md:w-full">
                <DashboardStats stats={dashboard.stats} />

                <div className="flex justify-between gap-2 space-y-4">
                    <div className="flex justify-between gap-2">
                        <SearchBar value={filters?.query} tabIndex={1} />
                        <PerPageSelector value={filters?.per_page?.toString() ?? '10'} tabIndex={2} />
                        <Filter
                            open={openFilter}
                            setOpen={setOpenFilter}
                            keys={[
                                'shift',
                                'department',
                                'work-center',
                                'unplanned-report-category',
                                'unplanned-report-priority',
                                'unplanned-report-status',
                                'failureCause',
                                'equipmentType',
                                'section',
                                'machine',
                            ]}
                        >
                            {referenceData?.statuses?.data && (
                                <>
                                    <FilterUnplannedReportStatus statuses={referenceData?.statuses?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.machines?.data && (
                                <>
                                    <FilterMachine machines={referenceData?.machines?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.categories?.data && (
                                <>
                                    <FilterUnplannedReportCategory categories={referenceData?.categories?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.sections?.data && (
                                <>
                                    <FilterUnplannedReportSection sections={referenceData?.sections?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.causes?.data && (
                                <>
                                    <FilterUnplannedReportFailureCause causes={referenceData?.causes?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.equipmentTypes?.data && (
                                <>
                                    <FilterUnplannedReportEquipmentType equipmentTypes={referenceData?.equipmentTypes?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.shifts?.data && (
                                <>
                                    <FilterShift shifts={referenceData?.shifts?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.priorities?.data && (
                                <>
                                    <FilterUnplannedReportPriority priorities={referenceData?.priorities?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.departments?.data && (
                                <>
                                    <FilterDepartment departments={referenceData?.departments?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData?.workCenters?.data && (
                                <>
                                    <FilterWorkCenter workCenters={referenceData?.workCenters?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            <FilterWithTrashed />
                        </Filter>
                        <DateRangePopover />
                    </div>

                    <ButtonGroup>
                        {can.create_unplannedreport && <ButtonAdd route={route('unplanned-reports.create')} tabIndex={3} />}

                        {/* <ButtonExport tabIndex={4} onClick={() => (window.location.href = route('unplanned-reports.export'))} /> */}
                    </ButtonGroup>
                </div>

                <Tabs defaultValue="data-table">
                    <TabsList>
                        <TabsTrigger value="data-table">Data Table</TabsTrigger>
                        <TabsTrigger value="leaderboards">Leaderboards</TabsTrigger>
                    </TabsList>
                    <TabsContent value="data-table">
                        <TableUnplannedReport
                            withHeader={false}
                            referenceData={referenceData}
                            unplannedReports={unplannedReports}
                            filters={filters}
                        />
                    </TabsContent>
                    <TabsContent value="leaderboards">
                        <LeaderboardsComponent leaderboards={dashboard.leaderboards} />
                    </TabsContent>
                </Tabs>
            </TableLayout>
        </AppLayout>
    );
}
