import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import usePermissions from '@/hooks/use-permissions';
import { cfl } from '@/lib/utils';
import { WorkOrder, WorkOrderLog, WorkOrderStatusHistory } from '@/types';
import { CalendarDays, ClipboardList, Clock, History, User, Wrench } from 'lucide-react';

interface WorkOrderDetailProps {
    workOrder: WorkOrder;
}

function formatDate(value?: string | null): string {
    if (!value) return 'N/A';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return 'N/A';

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

// function getStatusClass(code?: string): string {
//     switch (code) {
//         case 'COMPLETED':
//             return 'border-transparent bg-emerald-600 text-white';

//         case 'IN_PROGRESS':
//             return 'border-transparent bg-blue-600 text-white';

//         case 'ON_HOLD':
//             return 'border-transparent bg-red-600 text-white';

//         case 'ASSIGNED':
//             return 'border-transparent bg-amber-500 text-white';

//         case 'OPEN':
//         default:
//             return 'border-border bg-secondary text-secondary-foreground';
//     }
// }

function getPriorityClass(code?: string): string {
    switch (code) {
        case 'CRITICAL':
            return 'border-transparent bg-red-600 text-white';

        case 'HIGH':
            return 'border-transparent bg-orange-500 text-white';

        case 'MEDIUM':
            return 'border-transparent bg-yellow-500 text-black';

        case 'LOW':
        default:
            return 'border-border bg-secondary text-secondary-foreground';
    }
}

export default function WorkOrderDetail({ workOrder }: WorkOrderDetailProps) {
    const { can } = usePermissions();

    return (
        <div className="flex min-w-0 flex-col gap-4 px-4 py-4">
            <div className="flex flex-col justify-between sm:flex-row sm:items-start">
                {/* Images */}
                <div className="flex flex-row gap-2 text-sm">
                    {/* <Button variant="outline" size="icon">
                        <ArrowLeft />
                    </Button> */}
                    <div className="flex flex-col gap-1">
                        <span>{workOrder.work_order_no}</span>
                        <span>
                            <Badge className="text-xs">{workOrder.status?.code}</Badge>
                        </span>
                    </div>
                    {/* <Card className="p-0">
                        <CardContent className="p-6">
                            <div className="flex flex-row gap-2">
                                {workOrder?.images?.map((image) => (
                                    <img
                                        className="aspect-video h-20 items-start overflow-hidden rounded-sm object-cover"
                                        src={`/storage/${image.path}`}
                                        alt={image.original_name ?? image.category}
                                    />
                                ))}
                            </div>
                        </CardContent>
                    </Card> */}
                </div>

                {can.update_workorder && (
                    <Button asChild>
                        {/* <Link href={route('work-orders.edit', workOrder.id)}>
                            <Pencil className="mr-2 size-4" />
                            Edit Work Order
                        </Link> */}
                    </Button>
                )}
            </div>

            <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-5">
                <div className="col-span-1 grid gap-4 xl:col-span-3">
                    {/* Work Order Information */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <ClipboardList className="text-muted-foreground size-5" />

                                <CardTitle className="text-base">Work Order Information</CardTitle>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            {/* Description */}
                            <div className="space-y-2">
                                <h3 className="text-sm font-medium">Description</h3>

                                <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                                    {workOrder.description || 'No description provided.'}
                                </p>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {/* Priority */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Priority</p>

                                    {workOrder.priority ? (
                                        <Badge className={getPriorityClass(workOrder.priority.code)}>{workOrder.priority.name}</Badge>
                                    ) : (
                                        <span className="text-sm">N/A</span>
                                    )}
                                </div>

                                {/* Department */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Department</p>

                                    <p className="text-sm font-medium">{workOrder.department?.name ?? 'N/A'}</p>
                                </div>

                                {/* Work Center */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Work Center</p>

                                    <p className="text-sm font-medium">{workOrder.workCenter?.name ?? 'N/A'}</p>
                                </div>

                                {/* Equipment */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Equipment</p>

                                    <p className="text-sm font-medium">{workOrder.equipment?.code ?? 'N/A'}</p>
                                </div>

                                {/* Functional Location */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Functional Location</p>

                                    <p className="text-sm font-medium">{workOrder.functionalLocation?.code ?? 'N/A'}</p>
                                </div>

                                {/* Reporter */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Reported By</p>

                                    <div className="flex items-center gap-2">
                                        <User className="text-muted-foreground size-4" />

                                        <span className="text-sm font-medium">{workOrder.reporter?.name ?? 'N/A'}</span>
                                    </div>
                                </div>

                                {/* Reported At */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Reported At</p>

                                    <div className="flex items-center gap-2">
                                        <CalendarDays className="text-muted-foreground size-4" />

                                        <span className="text-sm">{formatDate(workOrder.reported_at)}</span>
                                    </div>
                                </div>

                                {/* Completed At */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Completed At</p>

                                    <div className="flex items-center gap-2">
                                        <Clock className="text-muted-foreground size-4" />

                                        <span className="text-sm">{formatDate(workOrder.completed_at)}</span>
                                    </div>
                                </div>

                                {/* Created At */}
                                <div className="space-y-2">
                                    <p className="text-muted-foreground text-xs">Created At</p>

                                    <span className="text-sm">{formatDate(workOrder.created_at)}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    {/* Activity Section */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Wrench className="text-muted-foreground size-5" />
                                <CardTitle className="text-base">Work Order Activity</CardTitle>
                            </div>
                        </CardHeader>

                        <CardContent>
                            {workOrder.logs && workOrder.logs.length > 0 ? (
                                <div className="space-y-5">
                                    {workOrder.logs.map((log: WorkOrderLog, index) => {
                                        return (
                                            <div key={log.id} className="relative flex gap-4">
                                                <div className="flex flex-col items-center">
                                                    <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">
                                                        {index + 1}
                                                    </div>

                                                    {index !== workOrder.logs!.length - 1 && <div className="bg-border mt-2 w-px flex-1" />}
                                                </div>

                                                <div className="min-w-0 flex-1 space-y-3 pb-5">
                                                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                                        <div>
                                                            <h3 className="text-sm font-semibold">Activity #{index + 1}</h3>

                                                            <p className="text-muted-foreground text-xs">{formatDate(log.activity_date)}</p>
                                                        </div>

                                                        <div className="flex flex-col justify-between gap-1">
                                                            {log.shift && (
                                                                <Badge variant="outline" className="text-xs">
                                                                    {log.shift.name}
                                                                </Badge>
                                                            )}
                                                            <span className="text-muted-foreground text-xs">{log.shift?.time}</span>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-2">
                                                        {log.cause && (
                                                            <div className="space-y-1">
                                                                <p className="text-xs font-medium">Cause</p>

                                                                <p className="text-muted-foreground text-sm whitespace-pre-line">{log.cause}</p>
                                                            </div>
                                                        )}

                                                        <div className="space-y-1">
                                                            <p className="text-xs font-medium">Action Taken</p>

                                                            <p className="text-muted-foreground text-sm whitespace-pre-line">{log.action_taken}</p>
                                                        </div>
                                                    </div>

                                                    {log.notes && (
                                                        <div className="space-y-1">
                                                            <p className="text-xs font-medium">Notes</p>

                                                            <p className="text-muted-foreground text-sm whitespace-pre-line">{log.notes}</p>
                                                        </div>
                                                    )}

                                                    {log.images && log.images.length > 0 ? (
                                                        log.images.map((image) => {
                                                            return (
                                                                <img
                                                                    className="aspect-video h-20 items-start overflow-hidden rounded-sm object-cover"
                                                                    src={`/storage/${image.path}`}
                                                                    alt={image.original_name ?? image.category}
                                                                />
                                                            );
                                                        })
                                                    ) : (
                                                        <p>No images found</p>
                                                    )}

                                                    <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                                                        <span>
                                                            Recorded by:{' '}
                                                            <span className="text-foreground font-medium">{log.recorder?.name ?? 'N/A'}</span>
                                                        </span>

                                                        <span>
                                                            Technicians:{' '}
                                                            <span className="text-foreground font-medium">
                                                                {log.technicians?.map((technician) => technician.name).join(' | ') || 'N/A'}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                                    <Wrench className="text-muted-foreground size-8" />

                                    <p className="text-sm font-medium">No activity recorded</p>

                                    <p className="text-muted-foreground text-xs">
                                        Activity logs will appear here once technicians start working on this work order.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                <div className="col-span-1 xl:col-span-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <History className="text-muted-foreground size-5" />
                                <CardTitle className="text-base">History</CardTitle>
                            </div>
                        </CardHeader>

                        <CardContent>
                            {workOrder.statusHistories && workOrder.statusHistories.length > 0 ? (
                                <div className="flex flex-col gap-5">
                                    {workOrder.statusHistories.map((history: WorkOrderStatusHistory, index: number) => {
                                        return (
                                            <div key={index + history.id} className="flex gap-4 text-sm">
                                                <div className="flex w-full flex-row justify-between gap-3">
                                                    <div className="flex flex-row gap-4">
                                                        <div>
                                                            <Badge className="flex size-6 shrink-0 items-center justify-center rounded-full p-0">
                                                                {index + 1}
                                                            </Badge>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <div>
                                                                {history.from_status_id
                                                                    ? `Work order status changed from ${cfl(history.fromStatus?.code ?? '', true)} to ${cfl(history.toStatus?.code ?? '', true)}`
                                                                    : `Work order created and status is ${history.toStatus?.code}`}
                                                            </div>
                                                            <div className="text-muted-foreground text-sm">Note: {history.note}</div>
                                                        </div>
                                                    </div>
                                                    <div className="text-muted-foreground text-xs">{history.created_at}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div>No record found.</div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
