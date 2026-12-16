import UnplannedReportDetail from '@/components/unplanned-report-detail';
import AppLayout from '@/layouts/app-layout';
import { UnplannedReport } from '@/types';
import { Head } from '@inertiajs/react';
import { UnplannedReportCreateProps } from './create';

interface UnplannedReportDetailProps extends UnplannedReportCreateProps {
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

export default function Show({ unplannedReport, referenceData }: UnplannedReportDetailProps) {
    console.log(JSON.stringify(unplannedReport?.data?.breakdown));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={unplannedReport.data.report_no} />
            <UnplannedReportDetail unplannedReport={unplannedReport.data} referenceData={referenceData} />
        </AppLayout>
    );
}
