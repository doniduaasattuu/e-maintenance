import { ActionConfirm } from '@/components/action-confirm';
import TextLink from '@/components/text-link';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import usePermissions from '@/hooks/use-permissions';
import { cn, tableCaption } from '@/lib/utils';
import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { Meta, UnplannedReport } from '@/types';
import { router } from '@inertiajs/react';
import { Check, MoreHorizontalIcon, Trash2, Wrench } from 'lucide-react';
import { useState } from 'react';
import ButtonAdd from '../button-add';
import { DateRangePopover } from '../date-range-popover';
import DialogCompleteUnplannedReport from '../dialog-complete-unplanned-report';
import DialogUnplannedReportActivity from '../dialog-unplanned-report-activity';
import EmptyIcon from '../empty-icon';
import Filter from '../filter';
import FilterDepartment from '../filter-department';
import FilterShift from '../filter-shift';
import FilterUnplannedReportCategory from '../filter-unplanned-report-category';
import FilterUnplannedReportEquipmentType from '../filter-unplanned-report-equipment-type';
import FilterUnplannedReportFailureCause from '../filter-unplanned-report-failure-cause';
import FilterUnplannedReportPriority from '../filter-unplanned-report-priority';
import FilterUnplannedReportSection from '../filter-unplanned-report-section';
import FilterUnplannedReportStatus from '../filter-unplanned-report-status';
import FilterWithTrashed from '../filter-with-trashed';
import FilterWorkCenter from '../filter-work-center';
import { GeneratePagination } from '../generate-pagination';
import { PerPageSelector } from '../per-page-selector';
import SearchBar from '../search-bar';
import { Button } from '../ui/button';
import { ButtonGroup } from '../ui/button-group';
import { CommandSeparator } from '../ui/command';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';

interface UnplannedReportTableProps extends UnplannedReportCreateProps {
    unplannedReports: {
        data: UnplannedReport[];
        meta: Meta;
    };
    withHeader?: boolean;
    filters: {
        query: string;
        per_page: string;
    };
}

export default function TableUnplannedReport({ unplannedReports, withHeader = true, filters, referenceData }: UnplannedReportTableProps) {
    const { can } = usePermissions();
    const [selectedUnplannedReport, setSelectedUnplannedReport] = useState<UnplannedReport | null>(null);
    const meta = unplannedReports.meta;
    const caption = tableCaption(meta);
    const [activityDialogOpen, setActivityDialogOpen] = useState<boolean>(false);
    const [completeDialogOpen, setCompleteDialogOpen] = useState<boolean>(false);
    const [openFilter, setOpenFilter] = useState<boolean>(false);
    const [focusedRow, setFocusedRow] = useState<string | null>(null);

    function handleDeleteUnplannedReport(id: number) {
        router.delete(route('unplanned-reports.destroy', id));
    }

    function handleForceDeleteUnplannedReport(id: number) {
        router.delete(route('unplanned-reports.force-delete', id));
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
                <div className="flex justify-between gap-2 space-y-4">
                    <div className="flex justify-between gap-2">
                        <SearchBar value={filters?.query} tabIndex={1} />
                        <PerPageSelector value={filters?.per_page?.toString() ?? '10'} tabIndex={2} />
                        <Filter
                            open={openFilter}
                            setOpen={setOpenFilter}
                            keys={[
                                'shift',
                                'department',
                                'work-center',
                                'unplanned-report-category',
                                'unplanned-report-priority',
                                'unplanned-report-status',
                            ]}
                        >
                            {referenceData.statuses?.data && (
                                <>
                                    <FilterUnplannedReportStatus statuses={referenceData.statuses?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData.sections?.data && (
                                <>
                                    <FilterUnplannedReportSection sections={referenceData.sections?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData.causes?.data && (
                                <>
                                    <FilterUnplannedReportFailureCause causes={referenceData.causes?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData.equipmentTypes?.data && (
                                <>
                                    <FilterUnplannedReportEquipmentType equipmentTypes={referenceData.equipmentTypes?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData.shifts?.data && (
                                <>
                                    <FilterShift shifts={referenceData.shifts?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData.categories?.data && (
                                <>
                                    <FilterUnplannedReportCategory categories={referenceData.categories?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData.priorities?.data && (
                                <>
                                    <FilterUnplannedReportPriority priorities={referenceData.priorities?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData.departments?.data && (
                                <>
                                    <FilterDepartment departments={referenceData.departments?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            {referenceData.workCenters?.data && (
                                <>
                                    <FilterWorkCenter workCenters={referenceData.workCenters?.data ?? []} />
                                    <CommandSeparator />
                                </>
                            )}

                            <FilterWithTrashed />
                        </Filter>
                        <DateRangePopover />
                    </div>

                    <ButtonGroup>
                        {can.create_unplannedreport && <ButtonAdd route={route('unplanned-reports.create')} tabIndex={3} />}

                        {/* <ButtonExport tabIndex={4} onClick={() => (window.location.href = route('unplanned-reports.export'))} /> */}
                    </ButtonGroup>
                </div>
            )}

            <div className="grid min-w-0 overflow-x-auto rounded-md">
                {unplannedReports.data && unplannedReports.data.length > 0 ? (
                    <Table>
                        <TableCaption className="pb-4 text-sm">{caption}</TableCaption>

                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-muted-foreground">#</TableHead>

                                <TableHead className="text-muted-foreground">Category</TableHead>

                                <TableHead className="text-muted-foreground">Title</TableHead>

                                <TableHead className="text-muted-foreground">Status</TableHead>

                                <TableHead className="text-muted-foreground">Section</TableHead>

                                <TableHead className="text-muted-foreground">Equipment</TableHead>

                                <TableHead className="text-muted-foreground">Department</TableHead>

                                <TableHead className="text-muted-foreground">Reporter</TableHead>

                                <TableHead className="text-muted-foreground w-10 text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {unplannedReports.data.map((unplannedReport: UnplannedReport, index: number) => {
                                return (
                                    <TableRow
                                        key={unplannedReport.id}
                                        onClick={() => setFocusedRow(unplannedReport.report_no)}
                                        className={`${focusedRow === unplannedReport.report_no ? 'bg-muted' : undefined}`}
                                    >
                                        <TableCell className="w-12.5">{meta.from + index}</TableCell>

                                        <TableCell className="w-50">
                                            <div className="flex flex-col gap-1">
                                                <span className={cn('font-medium', unplannedReport.deleted_at ? 'bg-red-500' : undefined)}>
                                                    {unplannedReport.can.show ? (
                                                        <TextLink prefetch href={route('unplanned-reports.show', unplannedReport.id)}>
                                                            {unplannedReport.report_no}
                                                        </TextLink>
                                                    ) : (
                                                        unplannedReport.report_no
                                                    )}
                                                </span>

                                                <span className="text-muted-foreground text-sm">{unplannedReport.category?.name}</span>
                                            </div>
                                        </TableCell>

                                        <TableCell className="max-w-80 align-top">
                                            <div className="flex flex-col gap-2 self-start">
                                                <span className="truncate">{unplannedReport.title}</span>
                                                <span className="text-muted-foreground line-clamp-1 text-xs text-wrap">
                                                    {unplannedReport.description ?? 'No description provided.'}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex flex-col justify-between gap-1">
                                                <span>
                                                    {unplannedReport.status ? (
                                                        <span
                                                            className={cn(
                                                                `text-muted-foreground font-medium ${unplannedReport.status?.code == 'COMPLETED' ? 'text-lime-500' : 'text-sky-500'}`,
                                                            )}
                                                        >
                                                            {unplannedReport.status.name}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground">N/A</span>
                                                    )}
                                                </span>
                                                <span>
                                                    {unplannedReport.priority ? (
                                                        <Badge variant={getPriorityVariant(unplannedReport.priority.code)}>
                                                            {unplannedReport.priority.name}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-muted-foreground">N/A</span>
                                                    )}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex flex-col justify-between gap-1">
                                                <span>{unplannedReport.section?.name ? unplannedReport.section?.name : 'N/A'}</span>
                                                <span className="text-muted-foreground">
                                                    {unplannedReport.failureCause?.name ? unplannedReport.failureCause?.name : 'N/A'}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex flex-col justify-between gap-1">
                                                <span>{unplannedReport.equipmentType?.name ?? 'N/A'}</span>
                                                <span className="text-muted-foreground">{unplannedReport.equipment?.code ?? 'N/A'}</span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex max-w-150 flex-col justify-between gap-1">
                                                <span>{unplannedReport.department?.name ?? 'N/A'}</span>
                                                <span className="text-muted-foreground truncate">{unplannedReport.workCenter?.name ?? 'N/A'}</span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex flex-col justify-between gap-1">
                                                <span>{unplannedReport.reporter?.name ?? 'N/A'}</span>
                                                <span className="text-muted-foreground">{unplannedReport.reported_at}</span>
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="size-8">
                                                        <MoreHorizontalIcon />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    {!unplannedReport.deleted_at && (
                                                        <>
                                                            <DropdownMenuItem
                                                                onClick={() => {
                                                                    setActivityDialogOpen(true);
                                                                    setSelectedUnplannedReport(unplannedReport);
                                                                }}
                                                            >
                                                                <Wrench />
                                                                Add Activity
                                                            </DropdownMenuItem>
                                                            {unplannedReport.status?.code !== 'COMPLETED' && (
                                                                <DropdownMenuItem
                                                                    onClick={() => {
                                                                        setCompleteDialogOpen(true);
                                                                        setSelectedUnplannedReport(unplannedReport);
                                                                    }}
                                                                >
                                                                    <Check />
                                                                    Mark as Completed
                                                                </DropdownMenuItem>
                                                            )}
                                                        </>
                                                    )}

                                                    {unplannedReport.can.delete && !unplannedReport.deleted_at && (
                                                        <ActionConfirm
                                                            action={() => handleDeleteUnplannedReport(unplannedReport.id)}
                                                            description="This action cannot be undone. This will delete and remove your data from our servers."
                                                        >
                                                            <DropdownMenuItem
                                                                onSelect={(e) => e.preventDefault()}
                                                                className="text-red-600 focus:bg-red-50 focus:text-red-700"
                                                            >
                                                                <Trash2 className="h-4 w-4 text-red-500 focus:text-red-800" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </ActionConfirm>
                                                    )}

                                                    {unplannedReport.can.delete && unplannedReport.deleted_at && (
                                                        <ActionConfirm action={() => handleForceDeleteUnplannedReport(unplannedReport.id)}>
                                                            <DropdownMenuItem
                                                                onSelect={(e) => e.preventDefault()}
                                                                className="text-red-600 focus:bg-red-50 focus:text-red-700"
                                                            >
                                                                <Trash2 className="h-4 w-4 text-red-500 focus:text-red-800" />
                                                                Force Delete
                                                            </DropdownMenuItem>
                                                        </ActionConfirm>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                ) : (
                    <EmptyIcon />
                )}
            </div>

            <GeneratePagination meta={meta} />

            {selectedUnplannedReport && (
                <>
                    <DialogUnplannedReportActivity
                        mode="create"
                        unplannedReport={selectedUnplannedReport}
                        open={activityDialogOpen}
                        onOpenChange={setActivityDialogOpen}
                        referenceData={referenceData}
                    />
                    <DialogCompleteUnplannedReport report={selectedUnplannedReport} open={completeDialogOpen} onOpenChange={setCompleteDialogOpen} />
                </>
            )}
        </>
    );
}
