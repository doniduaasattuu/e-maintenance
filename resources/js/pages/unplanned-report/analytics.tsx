import AppLayout from '@/layouts/app-layout';
import { AnalyticsData, BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from 'recharts';

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';

import { DateRangePopover } from '@/components/date-range-popover';
import HeadingSmall from '@/components/heading-small';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import DashboardStats from '@/components/unplanned-report-dashboard/stats';
import { AlertCircle } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Analytics',
        href: route('unplanned-reports.analytics'),
    },
];

interface AnalyticsProps {
    analytics: AnalyticsData;
    // dashboard: {
    //     stats: DashboardUnplannedReportStats;
    // }
    filters: {
        start_date: string;
        end_date: string;
    };
}

const categoryChartConfig = {
    total: {
        label: 'Reports',
        color: 'var(--chart-1)',
    },
    category1: {
        color: 'var(--chart-1)',
    },
    category2: {
        color: 'var(--chart-2)',
    },
    category3: {
        color: 'var(--chart-3)',
    },
    category4: {
        color: 'var(--chart-4)',
    },
    category5: {
        color: 'var(--chart-5)',
    },
} satisfies ChartConfig;

const trendChartConfig = {
    total: {
        label: 'Reports',
        color: 'var(--chart-1)',
    },
} satisfies ChartConfig;

const distributionChartConfig = {
    total: {
        label: 'Reports',
        color: 'var(--chart-2)',
    },
} satisfies ChartConfig;

const formatNumber = (value: number) => new Intl.NumberFormat('id-ID').format(value);

const formatPercentage = (value: number) => `${value.toFixed(1)}%`;

const formatMonth = (value: string) => {
    const [year, month] = value.split('-');

    return new Date(Number(year), Number(month) - 1).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
    });
};

function SectionHeading({ title, description }: { title: string; description: string }) {
    return (
        <div className="space-y-1">
            <h2 className="text-md font-semibold tracking-tight">{title}</h2>
            <p className="text-muted-foreground text-sm">{description}</p>
        </div>
    );
}

function DistributionChart({ data }: { data: AnalyticsData['by_category'] }) {
    const total = data.reduce((sum, item) => sum + item.total, 0);

    const colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];

    return (
        <Card className="bg-sidebar/80 hover:bg-sidebar min-w-0">
            <CardHeader>
                <CardTitle className="text-md">Reports by Category</CardTitle>
                <CardDescription>Distribution of maintenance activities by category.</CardDescription>
            </CardHeader>

            <CardContent>
                {/* Donut Chart */}
                <div className="relative mx-auto h-60 w-full">
                    <ChartContainer config={categoryChartConfig} className="h-full w-full">
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="total"
                                nameKey="name"
                                innerRadius={65}
                                outerRadius={90}
                                paddingAngle={2}
                                strokeWidth={2}
                                stroke="var(--background)"
                            >
                                {data.map((_, index) => (
                                    <Cell key={index} fill={colors[index % colors.length]} />
                                ))}
                            </Pie>

                            <ChartTooltip
                                cursor={false}
                                content={
                                    <ChartTooltipContent
                                        hideLabel
                                        formatter={(value, _name, item) => (
                                            <div className="flex min-w-32.5 items-center justify-between gap-4">
                                                <span className="text-muted-foreground">{item.payload.name}</span>
                                                <span className="font-mono font-medium tabular-nums">{formatNumber(Number(value))}</span>
                                            </div>
                                        )}
                                    />
                                }
                            />
                        </PieChart>
                    </ChartContainer>

                    {/* Center Label */}
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold">{formatNumber(total)}</span>
                        <span className="text-muted-foreground text-xs">Total Reports</span>
                    </div>
                </div>

                {/* Legend */}
                <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
                    {data.map((item, index) => {
                        const percentage = total > 0 ? (item.total / total) * 100 : 0;

                        return (
                            <div key={item.name} className="flex min-w-0 items-start gap-2">
                                <span
                                    className="mt-1.5 size-2.5 shrink-0 rounded-full"
                                    style={{
                                        backgroundColor: colors[index % colors.length],
                                    }}
                                />

                                <div className="min-w-0 flex-1">
                                    <div className="flex justify-between gap-2 text-xs">
                                        <span className="truncate font-medium">{item.name}</span>

                                        <span className="text-muted-foreground shrink-0">{formatPercentage(percentage)}</span>
                                    </div>

                                    <p className="text-muted-foreground text-xs">{formatNumber(item.total)} reports</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}

function HorizontalBarChart({ title, description, data }: { title: string; description: string; data: AnalyticsData['by_section'] }) {
    const chartData = [...data];

    return (
        <Card className="bg-sidebar/80 hover:bg-sidebar min-w-0 overflow-hidden">
            <CardHeader>
                <CardTitle className="text-md">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>

            <CardContent className="min-w-0 overflow-hidden">
                {data.length === 0 ? (
                    <div className="text-muted-foreground flex h-55 items-center justify-center text-sm">No data available.</div>
                ) : (
                    <ChartContainer
                        config={distributionChartConfig}
                        className="h-auto min-h-60 w-full min-w-0"
                        style={{
                            height: Math.max(240, chartData.length * 42),
                        }}
                    >
                        <BarChart
                            accessibilityLayer
                            data={chartData}
                            layout="vertical"
                            margin={{
                                top: 5,
                                right: 8,
                                left: 0,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" />

                            <XAxis
                                type="number"
                                allowDecimals={false}
                                axisLine={false}
                                tickLine={false}
                                tickMargin={8}
                                tick={{
                                    fill: 'var(--muted-foreground)',
                                    fontSize: 11,
                                }}
                            />

                            <YAxis
                                type="category"
                                dataKey="name"
                                width={100}
                                axisLine={false}
                                tickLine={false}
                                tickMargin={6}
                                tick={{
                                    fill: 'var(--muted-foreground)',
                                    fontSize: 10,
                                }}
                                tickFormatter={(value: string) => (value.length > 15 ? `${value.slice(0, 15)}...` : value)}
                            />

                            <ChartTooltip
                                cursor={{
                                    fill: 'var(--muted)',
                                    opacity: 0.3,
                                }}
                                content={<ChartTooltipContent />}
                            />

                            <Bar dataKey="total" name="Reports" fill="var(--color-total)" radius={[0, 5, 5, 0]} barSize={20} />
                        </BarChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    );
}

export default function Analytics({ analytics }: AnalyticsProps) {
    // const [startDate, setStartDate] = useState(filters.start_date);
    // const [endDate, setEndDate] = useState(filters.end_date);

    const { stats, by_category, by_section, by_failure_cause, by_equipment_type, by_machine, monthly_trend } = analytics;

    // const completionRate = stats.total_jobs > 0 ? (stats.total_completed_jobs / stats.total_jobs) * 100 : 0;
    // const inProgressRate = stats.total_jobs > 0 ? (stats.total_in_progress_jobs / stats.total_jobs) * 100 : 0;

    const unassignedData = [
        {
            name: 'Section',
            total: by_section.find((item) => item.name === 'Unassigned')?.total ?? 0,
        },
        {
            name: 'Failure Cause',
            total: by_failure_cause.find((item) => item.name === 'Unassigned')?.total ?? 0,
        },
        {
            name: 'Equipment Type',
            total: by_equipment_type.find((item) => item.name === 'Unassigned')?.total ?? 0,
        },
        {
            name: 'Machine',
            total: by_machine.find((item) => item.name === 'Unassigned')?.total ?? 0,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analytics" />
            <div className="flex h-full flex-1 flex-col space-y-4 rounded-xl p-4">
                <div className="mb-8 flex items-center justify-between gap-2 align-top">
                    <div className="flex w-full flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-2">
                        <HeadingSmall title="Maintenance Analytics" description="Overview and insights of unplanned maintenance reports." />
                    </div>
                </div>
                <div className="space-y-4">
                    <DateRangePopover showPresets />
                    <DashboardStats stats={stats} />
                </div>

                <section className="space-y-3">
                    <SectionHeading title="Report Overview" description="Maintenance report trends and category distribution." />

                    <div className="grid items-stretch gap-4 xl:grid-cols-2">
                        <Card className="bg-sidebar/80 hover:bg-sidebar flex h-full min-w-0 flex-col">
                            <CardHeader>
                                <CardTitle className="text-md">Monthly Report Trend</CardTitle>
                                <CardDescription>Number of reports created each month.</CardDescription>
                            </CardHeader>

                            <CardContent className="flex flex-1 flex-col">
                                {monthly_trend.length === 0 ? (
                                    <div className="text-muted-foreground flex flex-1 items-center justify-center text-sm">No data available.</div>
                                ) : (
                                    <ChartContainer config={trendChartConfig} className="min-h-72 w-full flex-1">
                                        <LineChart
                                            accessibilityLayer
                                            data={monthly_trend}
                                            margin={{
                                                top: 10,
                                                right: 15,
                                                left: 5,
                                                bottom: 5,
                                            }}
                                        >
                                            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />

                                            <XAxis
                                                dataKey="month"
                                                tickFormatter={formatMonth}
                                                axisLine={false}
                                                tickLine={false}
                                                tickMargin={10}
                                                tick={{
                                                    fill: 'var(--muted-foreground)',
                                                    fontSize: 11,
                                                }}
                                            />

                                            <YAxis
                                                allowDecimals={false}
                                                axisLine={false}
                                                tickLine={false}
                                                tickMargin={10}
                                                tick={{
                                                    fill: 'var(--muted-foreground)',
                                                    fontSize: 11,
                                                }}
                                            />

                                            <ChartTooltip
                                                cursor={{
                                                    stroke: 'var(--muted-foreground)',
                                                    strokeDasharray: '3 3',
                                                }}
                                                content={<ChartTooltipContent />}
                                            />

                                            <Line
                                                type="monotone"
                                                dataKey="total"
                                                name="Reports"
                                                stroke="var(--color-total)"
                                                strokeWidth={2.5}
                                                dot={{
                                                    fill: 'var(--color-total)',
                                                    r: 4,
                                                }}
                                                activeDot={{ r: 6 }}
                                            />
                                        </LineChart>
                                    </ChartContainer>
                                )}
                            </CardContent>
                        </Card>

                        <DistributionChart data={by_category} />
                    </div>
                </section>

                <section className="space-y-3">
                    <SectionHeading title="Maintenance Analysis" description="Identify where maintenance activities occur and what causes them." />

                    <div className="grid gap-4 xl:grid-cols-2">
                        <HorizontalBarChart
                            title="Reports by Section"
                            description="Distribution of reports across machine sections."
                            data={by_section}
                        />

                        <HorizontalBarChart
                            title="Reports by Failure Cause"
                            description="Most frequently reported failure causes."
                            data={by_failure_cause}
                        />

                        <HorizontalBarChart
                            title="Reports by Equipment Type"
                            description="Maintenance reports grouped by equipment type."
                            data={by_equipment_type}
                        />

                        <HorizontalBarChart title="Reports by Machine" description="Distribution of reports across machines." data={by_machine} />
                    </div>
                </section>

                <section className="space-y-3">
                    <SectionHeading title="Data Quality" description="Reports with missing classification or machine information." />

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <AlertCircle className="size-5 text-orange-500" />
                                <CardTitle className="text-md">Unassigned Records</CardTitle>
                            </div>
                            <CardDescription>Reports that have not been assigned to the respective classification.</CardDescription>
                        </CardHeader>

                        <CardContent>
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {unassignedData.map((item) => (
                                    <div key={item.name} className="bg-sidebar/80 hover:bg-sidebar rounded-lg border p-4">
                                        <p className="text-muted-foreground text-sm">{item.name}</p>
                                        <div className="mt-2 flex items-center justify-between">
                                            <span className="text-2xl font-bold">{formatNumber(item.total)}</span>
                                            <Badge variant={item.total > 0 ? 'destructive' : 'secondary'}>
                                                {item.total > 0 ? 'Needs Review' : 'Complete'}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </section>
            </div>
        </AppLayout>
    );
}
