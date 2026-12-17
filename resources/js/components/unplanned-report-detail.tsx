import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { UnplannedReport } from '@/types';
import { ArrowLeft } from 'lucide-react';
import { BreakdownTimeline } from './breakdown-timeline';
import UnplannedReportActivities from './unplanned-report-activities';
import UnplannedReportInformation from './unplanned-report-information';
import UnplannedReportStatus from './unplanned-report-status';

interface UnplannedReportDetailProps extends UnplannedReportCreateProps {
    unplannedReport: UnplannedReport;
}

export function getStatusClass(code?: string): string {
    switch (code) {
        case 'COMPLETED':
            return 'border-transparent bg-lime-600 text-white';

        case 'IN_PROGRESS':
            return 'border-transparent bg-blue-600 text-white';

        case 'ON_HOLD':
            return 'border-transparent bg-red-600 text-white';

        case 'ASSIGNED':
            return 'border-transparent bg-amber-500 text-white';

        case 'OPEN':
        default:
            return 'border-border bg-secondary text-secondary-foreground';
    }
}

export default function UnplannedReportDetail({ unplannedReport, referenceData }: UnplannedReportDetailProps) {
    return (
        <div className="flex min-w-0 flex-col gap-4 px-4 py-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex flex-row gap-3 text-sm">
                    <Button variant="outline" size="icon" onClick={() => window.history.back()}>
                        <ArrowLeft />
                    </Button>
                    <div className="flex flex-col gap-1">
                        <div className="flex flex-row items-center gap-2">
                            <span className="font-medium">{unplannedReport.report_no}</span>
                            <span>
                                <Badge className={`${getStatusClass(unplannedReport.status?.code)}`}>{unplannedReport.status?.name}</Badge>
                            </span>
                        </div>
                        <div className="text-muted-foreground">{unplannedReport.title}</div>
                    </div>
                </div>
            </div>

            <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-5">
                {/* Main Content */}
                <div className="grid gap-4 xl:col-span-3">
                    <UnplannedReportInformation referenceData={referenceData} unplannedReport={unplannedReport} />

                    <UnplannedReportActivities referenceData={referenceData} unplannedReport={unplannedReport} />
                </div>

                {/* Sidebar */}
                <div className="space-y-4 xl:col-span-2">
                    {unplannedReport?.breakdown && <BreakdownTimeline breakdown={unplannedReport.breakdown} />}
                    <UnplannedReportStatus unplannedReport={unplannedReport} />
                </div>
            </div>
        </div>
    );
}
