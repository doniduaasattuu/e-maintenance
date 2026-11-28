import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import usePermissions from '@/hooks/use-permissions';
import { UnplannedReport } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Edit } from 'lucide-react';
import UnplannedReportActivities from './unplanned-report-activities';
import UnplannedReportInformation from './unplanned-report-information';
import UnplannedReportStatus from './unplanned-report-status';

interface UnplannedReportDetailProps {
    unplannedReport: UnplannedReport;
}

export function getStatusClass(code?: string): string {
    switch (code) {
        case 'COMPLETED':
            return 'border-transparent bg-emerald-600 text-white';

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

export default function UnplannedReportDetail({ unplannedReport }: UnplannedReportDetailProps) {
    const { can } = usePermissions();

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

                {can.update_unplannedreport && (
                    <Button asChild variant="secondary" size="sm" className="text-sm">
                        <Link href={route('unplanned-reports.edit', unplannedReport.id)}>
                            <Edit className="mr-1 size-4" />
                            Edit Unplanned Report
                        </Link>
                    </Button>
                )}
            </div>

            <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-5">
                <div className="col-span-1 grid gap-4 xl:col-span-3">
                    <UnplannedReportInformation unplannedReport={unplannedReport} />
                    <UnplannedReportActivities unplannedReport={unplannedReport} />
                </div>

                <div className="col-span-1 xl:col-span-2">
                    <UnplannedReportStatus unplannedReport={unplannedReport} />
                </div>
            </div>
        </div>
    );
}
