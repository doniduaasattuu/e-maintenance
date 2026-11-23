import { ActionConfirm } from '@/components/action-confirm';
import TextLink from '@/components/text-link';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import usePermissions from '@/hooks/use-permissions';
import { tableCaption } from '@/lib/utils';
import { Meta, WorkOrder } from '@/types';
import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import ButtonAdd from '../button-add';
import ButtonExport from '../button-export';
import EmptyIcon from '../empty-icon';
import { GeneratePagination } from '../generate-pagination';
import { PerPageSelector } from '../per-page-selector';
import SearchBar from '../search-bar';
import { ButtonGroup } from '../ui/button-group';

interface WorkOrderTableProps {
    workOrders: {
        data: WorkOrder[];
        meta: Meta;
    };
    withHeader?: boolean;
    filters: {
        query: string;
        per_page: string;
    };
}

export default function TableWorkOrder({ workOrders, withHeader = true, filters }: WorkOrderTableProps) {
    const { can } = usePermissions();

    const meta = workOrders.meta;
    const caption = tableCaption(meta);

    function handleDeleteWorkOrder(id: number) {
        router.delete(route('work-orders.destroy', id));
    }

    function getStatusVariant(code?: string): 'default' | 'secondary' | 'destructive' | 'outline' {
        switch (code) {
            case 'COMPLETED':
                return 'default';

            case 'IN_PROGRESS':
                return 'secondary';

            case 'ON_HOLD':
                return 'destructive';

            case 'ASSIGNED':
                return 'outline';

            case 'OPEN':
            default:
                return 'outline';
        }
    }

    function getPriorityVariant(code?: string): 'default' | 'secondary' | 'destructive' | 'outline' {
        switch (code) {
            case 'CRITICAL':
                return 'destructive';

            case 'HIGH':
                return 'default';

            case 'MEDIUM':
                return 'secondary';

            case 'LOW':
            default:
                return 'outline';
        }
    }

    return (
        <>
            {withHeader && (
                <div className="flex justify-between gap-2">
                    <div className="flex justify-between gap-2">
                        <SearchBar value={filters?.query} tabIndex={1} />
                        <PerPageSelector value={filters?.per_page?.toString() ?? '10'} tabIndex={2} />
                    </div>

                    <ButtonGroup>
                        {can.create_workorder && <ButtonAdd route={route('work-orders.create')} tabIndex={3} />}

                        <ButtonExport tabIndex={4} onClick={() => (window.location.href = route('work-orders.export'))} />
                    </ButtonGroup>
                </div>
            )}

            <div className="grid min-w-0 overflow-x-auto rounded-md">
                {workOrders.data && workOrders.data.length > 0 ? (
                    <Table>
                        <TableCaption className="pb-4 text-sm">{caption}</TableCaption>

                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-muted-foreground">#</TableHead>

                                <TableHead className="text-muted-foreground min-w-60">Work Order</TableHead>

                                <TableHead className="text-muted-foreground">Priority</TableHead>

                                <TableHead className="text-muted-foreground">Status</TableHead>

                                <TableHead className="text-muted-foreground">Department</TableHead>

                                <TableHead className="text-muted-foreground">Reporter</TableHead>

                                {can.delete_workorder && <TableHead className="text-muted-foreground w-10 text-right">Action</TableHead>}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {workOrders.data.map((workOrder: WorkOrder, index: number) => (
                                <TableRow key={workOrder.id}>
                                    <TableCell className="w-12.5">{meta.from + index}</TableCell>

                                    <TableCell className="min-w-60">
                                        <div className="flex flex-col gap-1">
                                            <span className="font-medium">
                                                {can.show_workorder ? (
                                                    <TextLink href={route('work-orders.show', workOrder.id)}>{workOrder.work_order_no}</TextLink>
                                                ) : (
                                                    workOrder.work_order_no
                                                )}
                                            </span>

                                            <span className="text-muted-foreground line-clamp-2 text-xs">{workOrder.title}</span>
                                        </div>
                                    </TableCell>

                                    <TableCell>
                                        {workOrder.priority ? (
                                            <Badge variant={getPriorityVariant(workOrder.priority.code)}>{workOrder.priority.name}</Badge>
                                        ) : (
                                            <span className="text-muted-foreground">N/A</span>
                                        )}
                                    </TableCell>

                                    <TableCell>
                                        {workOrder.status ? (
                                            <Badge variant={getStatusVariant(workOrder.status.code)}>{workOrder.status.name}</Badge>
                                        ) : (
                                            <span className="text-muted-foreground">N/A</span>
                                        )}
                                    </TableCell>

                                    <TableCell>
                                        <div className="flex flex-col justify-between gap-1">
                                            <span>{workOrder.department?.name ?? 'N/A'}</span>
                                            <span className="text-muted-foreground">{workOrder.workCenter?.name ?? 'N/A'}</span>
                                        </div>
                                    </TableCell>

                                    <TableCell>
                                        <div className="flex flex-col justify-between gap-1">
                                            <span>{workOrder.reporter?.name ?? 'N/A'}</span>
                                            <span className="text-muted-foreground">{workOrder.reported_at}</span>
                                        </div>
                                    </TableCell>

                                    {can.delete_workorder && (
                                        <TableCell className="w-10 text-right">
                                            <ActionConfirm
                                                action={() => handleDeleteWorkOrder(workOrder.id)}
                                                title={`Delete Work Order ${workOrder.work_order_no}?`}
                                                description="This action will move this work order to the deleted records. You can restore it later."
                                            >
                                                <Trash2 size={18} className="text-red-500" />
                                            </ActionConfirm>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <EmptyIcon />
                )}
            </div>

            <GeneratePagination meta={meta} />
        </>
    );
}
