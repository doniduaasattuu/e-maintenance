import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardUnplannedReportStats as DashboardStatsType } from '@/types';

import { BriefcaseBusiness, CircleCheck, Clock3, Users } from 'lucide-react';

interface DashboardStatsProps {
    stats: DashboardStatsType;
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
    const items = [
        {
            title: 'Total Jobs',
            value: stats.total_jobs,
            description: 'Total unplanned reports',
            icon: BriefcaseBusiness,
            iconClass: 'text-blue-500',
            iconBackground: 'bg-blue-500/10',
        },
        {
            title: 'Completed Jobs',
            value: stats.total_completed_jobs,
            description: 'Successfully completed reports',
            icon: CircleCheck,
            iconClass: 'text-lime-500',
            iconBackground: 'bg-lime-500/10',
        },
        {
            title: 'In Progress Jobs',
            value: stats.total_in_progress_jobs,
            description: 'Reports currently in progress',
            icon: Clock3,
            iconClass: 'text-amber-500',
            iconBackground: 'bg-amber-500/10',
        },
        {
            title: 'Active Technicians',
            value: stats.total_active_technicians,
            description: 'Unique technicians involved',
            icon: Users,
            iconClass: 'text-violet-500',
            iconBackground: 'bg-violet-500/10',
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => {
                const Icon = item.icon;

                return (
                    <Card className="bg-sidebar/80 hover:bg-sidebar flex h-full flex-col space-y-3 lg:space-y-5 xl:space-y-6">
                        <CardHeader className="mb-2 flex flex-row items-center justify-between space-y-0 md:pb-2">
                            <CardTitle className="text-muted-foreground text-sm font-medium">{item.title}</CardTitle>
                            <Icon className={item.iconClass} />
                        </CardHeader>
                        <CardContent className="space-y-2 lg:space-y-3 xl:space-y-4">
                            <div className="text-3xl font-bold sm:text-4xl md:text-5xl">{item.value}</div>
                            <p className="text-muted-foreground mt-1 text-xs sm:text-sm">{item.description}</p>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
