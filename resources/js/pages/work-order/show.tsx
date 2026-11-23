import WorkOrderDetail from '@/components/work-order-detail';
import AppLayout from '@/layouts/app-layout';
import { WorkOrder } from '@/types';
import { Head } from '@inertiajs/react';

interface WorkOrderDetailProps {
    workOrder: {
        data: WorkOrder;
    };
}

export default function Show({ workOrder }: WorkOrderDetailProps) {
    const breadcrumbs = [
        {
            title: 'Work Orders',
            href: route('work-orders.index'),
        },
        {
            title: workOrder.data.work_order_no,
            href: '#',
        },
    ];

    console.log(workOrder);
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={workOrder.data.work_order_no} />
            <WorkOrderDetail workOrder={workOrder.data} />
        </AppLayout>
    );
}
