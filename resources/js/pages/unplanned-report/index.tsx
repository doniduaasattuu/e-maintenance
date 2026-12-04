import TableUnplannedReport from '@/components/tables/table-unplanned-report';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Leaderboards as LeaderboardsComponent } from '@/components/unplanned-report-dashboard/leaderboards';
import DashboardStats from '@/components/unplanned-report-dashboard/stats';
import AppLayout from '@/layouts/app-layout';
import TableLayout from '@/layouts/table/layout';
import { UI_STRINGS } from '@/lib/ui-strings';
import { BreadcrumbItem, DashboardUnplannedReportStats, Leaderboards, Meta, UnplannedReport } from '@/types';
import { UnplannedReportCreateProps } from './create';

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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <TableLayout
                moduleKey={'UNPLANNED_REPORT'}
                className="md:w-full"
                // action={
                //     <Select items={items}>
                //         <SelectTrigger className="w-full max-w-48">
                //             <SelectValue />
                //         </SelectTrigger>
                //         <SelectContent>
                //             <SelectGroup>
                //                 <SelectLabel>Fruits</SelectLabel>
                //                 {items.map((item) => (
                //                     <SelectItem key={item.value} value={item.value}>
                //                         {item.label}
                //                     </SelectItem>
                //                 ))}
                //             </SelectGroup>
                //         </SelectContent>
                //     </Select>
                // }
            >
                <DashboardStats stats={dashboard.stats} />

                <Tabs defaultValue="data-table">
                    <TabsList>
                        <TabsTrigger value="data-table">Data Table</TabsTrigger>
                        <TabsTrigger value="leaderboards">Leaderboards</TabsTrigger>
                    </TabsList>
                    <TabsContent value="data-table">
                        <TableUnplannedReport referenceData={referenceData} unplannedReports={unplannedReports} filters={filters} />
                    </TabsContent>
                    <TabsContent value="leaderboards">
                        <LeaderboardsComponent leaderboards={dashboard.leaderboards} />
                    </TabsContent>
                </Tabs>
            </TableLayout>
        </AppLayout>
    );
}
