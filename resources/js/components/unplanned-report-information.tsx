import { formatDate } from '@/lib/utils';
import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { UnplannedReport } from '@/types';
import { CalendarDays, ClipboardList, Clock, Edit, User } from 'lucide-react';
import { useState } from 'react';
import DialogEditUnplannedReport from './dialog-edit-unplanned-report';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface Props extends UnplannedReportCreateProps {
    unplannedReport: UnplannedReport;
}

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

export default function UnplannedReportInformation({ unplannedReport, referenceData }: Props) {
    const [editDialogOpen, setEditDialogOpen] = useState<boolean>(false);

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <ClipboardList className="text-muted-foreground size-5" />
                            <CardTitle className="text-base">Report Information</CardTitle>
                        </div>
                        {unplannedReport.can.update && (
                            <Button size="sm" variant="outline" onClick={() => setEditDialogOpen(true)}>
                                <Edit /> Edit
                            </Button>
                        )}
                    </div>
                </CardHeader>

                <CardContent className="space-y-6">
                    {/* Description */}
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium">Description</h3>
                        <p className="text-muted-foreground truncate text-sm leading-relaxed whitespace-pre-line">
                            {unplannedReport.description || 'No description provided.'}
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {/* Priority */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Priority</p>
                            {unplannedReport.priority ? (
                                <Badge className={getPriorityClass(unplannedReport.priority.code)}>{unplannedReport.priority.name}</Badge>
                            ) : (
                                <span className="text-sm">N/A</span>
                            )}
                        </div>

                        {/* Department */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Department</p>
                            <p className="text-sm font-medium">{unplannedReport.department?.name ?? 'N/A'}</p>
                        </div>

                        {/* Work Center */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Work Center</p>
                            <p className="text-sm font-medium">{unplannedReport.workCenter?.name ?? 'N/A'}</p>
                        </div>

                        {/* Created At */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Category</p>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">{unplannedReport.category?.name}</span>
                            </div>
                        </div>

                        {/* Equipment */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Equipment</p>
                            <p className="text-sm font-medium">{unplannedReport.equipment?.code ?? 'N/A'}</p>
                        </div>

                        {/* Functional Location */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Functional Location</p>
                            <p className="text-sm font-medium">{unplannedReport.functionalLocation?.code ?? 'N/A'}</p>
                        </div>

                        {/* Cause of Failure */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Cause of Failure</p>
                            <p className="text-sm font-medium">{unplannedReport.failureCause?.name ?? 'N/A'}</p>
                        </div>

                        {/* Equipment Type */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Equipment Type</p>
                            <p className="text-sm font-medium">{unplannedReport.equipmentType?.name ?? 'N/A'}</p>
                        </div>

                        {/* Section */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Section</p>
                            <p className="text-sm font-medium">
                                {unplannedReport.section?.name ?? 'N/A'}
                                {unplannedReport?.machine?.name && ` - ${unplannedReport?.machine?.code}`}
                            </p>
                        </div>

                        {/* Reporter */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Reported By</p>

                            <div className="flex items-center gap-2">
                                <User className="text-muted-foreground size-4" />
                                <span className="text-sm font-medium">{unplannedReport.reporter?.name ?? 'N/A'}</span>
                            </div>
                        </div>

                        {/* Reported At */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Reported At</p>

                            <div className="flex items-center gap-2">
                                <CalendarDays className="text-muted-foreground size-4" />
                                <span className="text-sm">{formatDate(unplannedReport.reported_at)}</span>
                            </div>
                        </div>

                        {/* Completed At */}
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-xs">Completed At</p>

                            <div className="flex items-center gap-2">
                                <Clock className="text-muted-foreground size-4" />
                                <span className="text-sm">{formatDate(unplannedReport.completed_at)}</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {unplannedReport.can.update && (
                <DialogEditUnplannedReport
                    report={unplannedReport}
                    referenceData={referenceData}
                    functionalLocation={unplannedReport.functionalLocation}
                    equipment={unplannedReport.equipment}
                    open={editDialogOpen}
                    onOpenChange={setEditDialogOpen}
                />
            )}
        </>
    );
}
