import { AlertCircle, CheckCircle2, ClockAlert, PlayCircle, Wrench } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { UnplannedReportBreakdown } from '@/types';

interface BreakdownTimelineProps {
    breakdown: UnplannedReportBreakdown;
}

const formatDateTime = (value: string | null) => {
    if (!value) return null;

    return (
        new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(value)) + ' WIB'
    );
};

const formatDuration = (minutes: number | null) => {
    if (minutes === null) return '—';

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) return `${remainingMinutes}m`;

    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;

    if (days > 0) {
        return `${days}d ${remainingHours}h ${remainingMinutes}m`;
    }

    return `${hours}h ${remainingMinutes}m`;
};

export function BreakdownTimeline({ breakdown }: BreakdownTimelineProps) {
    const isWorkStarted = !!breakdown.work_started_at;
    const isWorkCompleted = !!breakdown.work_completed_at;
    const isMachineStarted = !!breakdown.machine_started_at;
    const isReturnedToService = !!breakdown.returned_to_service_at;

    const status = isReturnedToService
        ? {
              label: 'Restored',
              variant: 'default' as const,
              className: 'bg-lime-600 text-white',
          }
        : isMachineStarted
          ? {
                label: 'Machine Startup',
                variant: 'secondary' as const,
                className: '',
            }
          : isWorkCompleted
            ? {
                  label: 'Awaiting Machine Startup',
                  variant: 'secondary' as const,
                  className: '',
              }
            : isWorkStarted
              ? {
                    label: 'Repair in Progress',
                    variant: 'secondary' as const,
                    className: '',
                }
              : {
                    label: 'Awaiting Repair',
                    variant: 'destructive' as const,
                    className: '',
                };

    const timeline = [
        {
            title: 'Breakdown Started',
            description: 'Equipment stopped operating',
            date: breakdown.breakdown_started_at,
            icon: AlertCircle,
            state: 'completed',
        },
        {
            title: 'Work Started',
            description: 'Technician started troubleshooting and maintenance',
            date: breakdown.work_started_at,
            icon: Wrench,
            state: isWorkStarted ? 'completed' : 'pending',
        },
        {
            title: 'Work Completed',
            description: 'Maintenance work completed, ready for machine startup',
            date: breakdown.work_completed_at,
            icon: CheckCircle2,
            state: isWorkCompleted ? 'completed' : 'pending',
        },
        {
            title: 'Machine Started',
            description: 'Equipment started and entered the startup process',
            date: breakdown.machine_started_at,
            icon: PlayCircle,
            state: isMachineStarted ? 'completed' : 'pending',
        },
        {
            title: 'Returned to Service',
            description: 'Equipment returned to its intended operational function',
            date: breakdown.returned_to_service_at,
            icon: CheckCircle2,
            state: isReturnedToService ? 'completed' : 'pending',
        },
    ];

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-2">
                    <ClockAlert className="text-muted-foreground size-5" />
                    <CardTitle className="text-base">Breakdown Information</CardTitle>
                </div>

                <Badge className={status.className} variant={status.variant}>
                    {status.label}
                </Badge>
            </CardHeader>

            <CardContent className="space-y-5">
                {/* Duration Summary */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg p-3">
                        <p className="text-muted-foreground text-xs">Total Downtime</p>
                        <p className="mt-1 text-xl font-semibold text-red-500 tabular-nums">{formatDuration(breakdown.breakdown_time_minutes)}</p>
                    </div>

                    <div className="rounded-lg p-3">
                        <p className="text-muted-foreground text-xs">Waiting Time</p>
                        <p className="mt-1 text-xl font-semibold text-amber-500 tabular-nums">{formatDuration(breakdown.waiting_time_minutes)}</p>
                    </div>

                    <div className="rounded-lg p-3">
                        <p className="text-muted-foreground text-xs">Repair Duration</p>
                        <p className="mt-1 text-xl font-semibold text-sky-500 tabular-nums">{formatDuration(breakdown.repair_duration_minutes)}</p>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-xs">Total Downtime (Minutes)</p>
                    <p className="text-sm font-semibold tabular-nums">{breakdown.breakdown_time_minutes?.toLocaleString('id-ID') ?? '—'} min</p>
                </div>

                <Separator />

                {/* Timeline */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold">Breakdown Timeline</h3>

                    <div className="space-y-0">
                        {timeline.map((item, index) => {
                            const Icon = item.icon;
                            const isCompleted = item.state === 'completed';

                            return (
                                <div key={item.title} className="relative flex gap-3 pb-6 last:pb-0">
                                    {index !== timeline.length - 1 && (
                                        <div className={`absolute top-8 left-3.75 h-full w-px ${isCompleted ? 'bg-primary/40' : 'bg-border'}`} />
                                    )}

                                    <div
                                        className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border ${
                                            isCompleted
                                                ? 'border-primary bg-primary text-primary-foreground'
                                                : 'border-border bg-muted text-muted-foreground'
                                        }`}
                                    >
                                        <Icon className="size-4" />
                                    </div>

                                    <div className="min-w-0 flex-1 pt-0.5">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="text-sm font-medium">{item.title}</p>

                                            <Badge variant={isCompleted ? 'outline' : 'secondary'}>{isCompleted ? 'Recorded' : 'Pending'}</Badge>
                                        </div>

                                        <p className="text-muted-foreground mt-1 text-xs">{item.description}</p>

                                        <p className="mt-1 text-sm">{formatDateTime(item.date) ?? 'Not recorded yet'}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {breakdown.remarks && (
                    <>
                        <Separator />

                        <div className="space-y-1">
                            <h3 className="text-sm font-semibold">Remarks</h3>
                            <p className="text-muted-foreground text-sm whitespace-pre-wrap">{breakdown.remarks}</p>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
