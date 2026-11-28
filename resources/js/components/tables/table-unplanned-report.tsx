import { ActionConfirm } from '@/components/action-confirm';
import TextLink from '@/components/text-link';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import usePermissions from '@/hooks/use-permissions';
import { tableCaption } from '@/lib/utils';
import { Meta, UnplannedReport } from '@/types';
import { router } from '@inertiajs/react';
import { MoreHorizontalIcon, Trash2, Wrench } from 'lucide-react';
import ButtonAdd from '../button-add';
import ButtonExport from '../button-export';
import EmptyIcon from '../empty-icon';
import { GeneratePagination } from '../generate-pagination';
import { PerPageSelector } from '../per-page-selector';
import SearchBar from '../search-bar';
import { Button } from '../ui/button';
import { ButtonGroup } from '../ui/button-group';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { getStatusClass } from '../unplanned-report-detail';

interface UnplannedReportTableProps {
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

export default function TableUnplannedReport({ unplannedReports, withHeader = true, filters }: UnplannedReportTableProps) {
    const { can } = usePermissions();

    const meta = unplannedReports.meta;
    const caption = tableCaption(meta);

    function handleDeleteUnplannedReport(id: number) {
        router.delete(route('unplanned-reports.destroy', id));
    }

    // function getStatusVariant(code?: string): 'default' | 'secondary' | 'destructive' | 'outline' {
    //     switch (code) {
    //         case 'COMPLETED':
    //             return 'default';

    //         case 'IN_PROGRESS':
    //             return 'secondary';

    //         case 'ON_HOLD':
    //             return 'destructive';

    //         case 'ASSIGNED':
    //             return 'outline';

    //         case 'OPEN':
    //         default:
    //             return 'outline';
    //     }
    // }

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
                        {can.create_unplannedreport && <ButtonAdd route={route('unplanned-reports.create')} tabIndex={3} />}

                        <ButtonExport tabIndex={4} onClick={() => (window.location.href = route('unplanned-reports.export'))} />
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

                                <TableHead className="text-muted-foreground min-w-60">Category</TableHead>

                                <TableHead className="text-muted-foreground">Title</TableHead>

                                <TableHead className="text-muted-foreground">Priority</TableHead>

                                <TableHead className="text-muted-foreground">Status</TableHead>

                                <TableHead className="text-muted-foreground">Department</TableHead>

                                <TableHead className="text-muted-foreground">Reporter</TableHead>

                                {can.delete_unplannedreport && <TableHead className="text-muted-foreground w-10 text-right">Action</TableHead>}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {unplannedReports.data.map((unplannedReport: UnplannedReport, index: number) => (
                                <TableRow key={unplannedReport.id}>
                                    <TableCell className="w-12.5">{meta.from + index}</TableCell>

                                    <TableCell className="min-w-60">
                                        <div className="flex flex-col gap-1">
                                            <span className="font-medium">
                                                {can.show_unplannedreport ? (
                                                    <TextLink href={route('unplanned-reports.show', unplannedReport.id)}>
                                                        {unplannedReport.report_no}
                                                    </TextLink>
                                                ) : (
                                                    unplannedReport.report_no
                                                )}
                                            </span>

                                            <span className="text-muted-foreground text-sm">{unplannedReport.category?.name}</span>
                                            {/* <span className="text-muted-foreground line-clamp-2 text-xs">{unplannedReport.title}</span> */}
                                        </div>
                                    </TableCell>

                                    <TableCell className="align-top">
                                        <div className="flex flex-col gap-2 self-start">
                                            <span>{unplannedReport.title}</span>
                                            <span className="text-muted-foreground line-clamp-2 text-xs">{unplannedReport.description}</span>
                                        </div>
                                    </TableCell>

                                    <TableCell>
                                        {unplannedReport.priority ? (
                                            <Badge variant={getPriorityVariant(unplannedReport.priority.code)}>{unplannedReport.priority.name}</Badge>
                                        ) : (
                                            <span className="text-muted-foreground">N/A</span>
                                        )}
                                    </TableCell>

                                    <TableCell>
                                        {unplannedReport.status ? (
                                            <Badge className={`${getStatusClass(unplannedReport.status.code)}`}>{unplannedReport.status.name}</Badge>
                                        ) : (
                                            <span className="text-muted-foreground">N/A</span>
                                        )}
                                    </TableCell>

                                    <TableCell>
                                        <div className="flex flex-col justify-between gap-1">
                                            <span>{unplannedReport.department?.name ?? 'N/A'}</span>
                                            <span className="text-muted-foreground">{unplannedReport.workCenter?.name ?? 'N/A'}</span>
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
                                                <DropdownMenuItem onClick={() => console.log('OK')}>
                                                    <Wrench />
                                                    Action
                                                </DropdownMenuItem>

                                                {can.delete_unplannedreport && (
                                                    <ActionConfirm action={() => handleDeleteUnplannedReport(unplannedReport.id)}>
                                                        <DropdownMenuItem
                                                            onSelect={(e) => e.preventDefault()}
                                                            className="text-red-600 focus:bg-red-50 focus:text-red-700"
                                                        >
                                                            <Trash2 className="h-4 w-4 text-red-500 focus:text-red-800" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </ActionConfirm>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>

                                    {/* {can.delete_unplannedreport && (
                                        <TableCell className="w-10 text-right">
                                            <ActionConfirm
                                                action={() => handleDeleteUnplannedReport(unplannedReport.id)}
                                                title={`Delete Unplanned Report ${unplannedReport.report_no}?`}
                                                description="This action will move this Unplanned Report to the deleted records. You can restore it later."
                                            >
                                                <Trash2 size={18} className="text-red-500" />
                                            </ActionConfirm>
                                        </TableCell>
                                    )} */}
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
