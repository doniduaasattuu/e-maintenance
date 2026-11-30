import { cfl } from '@/lib/utils';
import { UnplannedReport, UnplannedReportStatusHistory } from '@/types';
import { ArrowRight, History, UserRound } from 'lucide-react';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface Props {
    unplannedReport: UnplannedReport;
}

export default function UnplannedReportStatus({ unplannedReport }: Props) {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <History className="text-muted-foreground size-5" />
                    <CardTitle className="text-base">Status History</CardTitle>
                </div>
            </CardHeader>

            <CardContent>
                {unplannedReport.statusHistories && unplannedReport.statusHistories.length > 0 ? (
                    <div className="relative space-y-6">
                        {unplannedReport.statusHistories.map((history: UnplannedReportStatusHistory, index: number) => {
                            const isLast = index === unplannedReport.statusHistories!.length - 1;

                            const status = history.toStatus?.name ?? '';

                            return (
                                <div key={history.id} className="relative flex gap-4">
                                    {/* Timeline indicator */}
                                    <div className="relative flex flex-col items-center">
                                        <div className="bg-background border-primary relative z-10 flex size-3 shrink-0 items-center justify-center rounded-full border-2">
                                            <div className="bg-primary size-1 rounded-full" />
                                        </div>

                                        {!isLast && <div className="bg-border absolute top-3 h-[calc(100%+1.5rem)] w-px" />}
                                    </div>

                                    {/* History content */}
                                    <div className="flex min-w-0 flex-1 flex-col gap-2 pb-1">
                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-medium">
                                                    {history.from_status_id ? 'Status changed' : 'Report created'}
                                                </span>

                                                {history.fromStatus && (
                                                    <>
                                                        <Badge variant="outline">{cfl(history.fromStatus.name, true)}</Badge>

                                                        <ArrowRight className="text-muted-foreground size-3.5" />
                                                    </>
                                                )}

                                                <Badge variant="secondary">{cfl(status, true)}</Badge>
                                            </div>

                                            <time className="text-muted-foreground shrink-0 text-xs">{history.created_at}</time>
                                        </div>

                                        {history.note && <p className="text-muted-foreground text-sm">{history.note}</p>}

                                        {history.editor && (
                                            <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                                <UserRound className="size-3.5" />
                                                <span>Changed by {history.editor.name}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-muted-foreground py-6 text-center text-sm">No status history found.</div>
                )}
            </CardContent>
        </Card>
    );
}
