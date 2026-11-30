import TableUnplannedReport from '@/components/tables/table-unplanned-report';
import AppLayout from '@/layouts/app-layout';
import TableLayout from '@/layouts/table/layout';
import { UI_STRINGS } from '@/lib/ui-strings';
import { BreadcrumbItem, Meta, UnplannedReport } from '@/types';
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
}

export default function UnplannedReportIndex({ unplannedReports, filters, referenceData }: UnplannedReportProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <TableLayout moduleKey={'UNPLANNED_REPORT'} className="md:w-full">
                <TableUnplannedReport referenceData={referenceData} unplannedReports={unplannedReports} filters={filters} />
            </TableLayout>
        </AppLayout>
    );
}
