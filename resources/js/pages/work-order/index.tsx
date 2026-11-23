import TableWorkOrder from '@/components/tables/table-work-order';
import AppLayout from '@/layouts/app-layout';
import TableLayout from '@/layouts/table/layout';
import { UI_STRINGS } from '@/lib/ui-strings';
import { BreadcrumbItem, Meta, WorkOrder } from '@/types';

const strings = UI_STRINGS;
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: strings.WORK_ORDER?.plural ?? 'Work Orders',
        href: route('work-orders.index'),
    },
];

type WorkOrderProps = {
    workOrders: {
        data: WorkOrder[];
        meta: Meta;
    };
    filters: {
        query: string;
        per_page: string;
    };
};

export default function WorkOrderIndex({ workOrders, filters }: WorkOrderProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <TableLayout moduleKey={'WORK_ORDER'} className="md:w-full">
                <TableWorkOrder workOrders={workOrders} filters={filters} />
            </TableLayout>
        </AppLayout>
    );
}
