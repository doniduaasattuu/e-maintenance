import UnplannedReportDetail from '@/components/unplanned-report-detail';
import AppLayout from '@/layouts/app-layout';
import { UnplannedReport } from '@/types';
import { Head } from '@inertiajs/react';

interface UnplannedReportDetailProps {
    unplannedReport: {
        data: UnplannedReport;
    };
}

const breadcrumbs = [
    {
        title: 'Unplanned Report',
        href: route('unplanned-reports.index'),
    },
    {
        title: 'Detail',
        href: '#',
    },
];

export default function Show({ unplannedReport }: UnplannedReportDetailProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={unplannedReport.data.report_no} />
            <UnplannedReportDetail unplannedReport={unplannedReport.data} />
        </AppLayout>
    );
}
