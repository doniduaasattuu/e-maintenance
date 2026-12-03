import { useState } from 'react';

import { CalendarDays, Clock3, Edit, HardHat, ImageIcon, UserRound, UsersRound, Wrench } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

import { useIsMobile } from '@/hooks/use-mobile';
import { formatDateString } from '@/lib/utils';
import { UnplannedReportCreateProps } from '@/pages/unplanned-report/create';
import { UnplannedReport, UnplannedReportActivity, UnplannedReportImage } from '@/types';
import DialogAddUnplannedReportActivity from './dialog-unplanned-report-activity';
import Lightbox from './light-box';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

interface Props extends UnplannedReportCreateProps {
    unplannedReport: UnplannedReport;
}

export default function UnplannedReportActivities({ unplannedReport, referenceData }: Props) {
    const [selectedImage, setSelectedImage] = useState<UnplannedReportImage | null>(null);
    const [openEditDialog, setOpenEditDialog] = useState<boolean>(false);
    const [selectedActivity, setSelectedActivity] = useState<UnplannedReportActivity | null>(null);
    const isMobile = useIsMobile();

    return (
        <>
            {/* Activity Section */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <HardHat className="text-muted-foreground size-5" />
                        <CardTitle className="text-base">Report Activities</CardTitle>

                        <Badge variant="secondary" className="ml-auto">
                            {unplannedReport.activities?.length ?? 0} Activities
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent>
                    {unplannedReport.activities && unplannedReport.activities.length > 0 ? (
                        <div className="relative space-y-8">
                            {unplannedReport.activities.map((activity: UnplannedReportActivity, index: number) => {
                                const isLast = index === unplannedReport.activities!.length - 1;

                                return (
                                    <div key={activity.id} className="relative flex gap-4">
                                        {/* Timeline */}
                                        {unplannedReport.activities && unplannedReport?.activities?.length > 1 && !isMobile && (
                                            <div className="relative flex flex-col items-center">
                                                <div className="bg-primary/10 text-primary border-primary/20 relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border">
                                                    {/* <span className="text-sm">{index + 1}</span> */}
                                                    <span className="text-sm">
                                                        <Wrench className="size-4" />
                                                    </span>
                                                </div>

                                                {!isLast && <div className="bg-border absolute top-9 -bottom-8 w-px" />}
                                            </div>
                                        )}

                                        {/* Activity Content */}
                                        <div className="min-w-0 flex-1 space-y-4 pb-2">
                                            {/* Header */}
                                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                                <div className="space-y-1">
                                                    <h3 className="text-sm font-semibold">Activity #{index + 1}</h3>

                                                    <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                                        <span className="flex items-center gap-1.5">
                                                            <CalendarDays className="size-3.5" />
                                                            {formatDateString(new Date(activity.activity_date))}
                                                        </span>

                                                        {activity.shift && (
                                                            <Tooltip>
                                                                <TooltipContent>{activity.shift.time ? `${activity.shift.time}` : ''}</TooltipContent>
                                                                <TooltipTrigger>
                                                                    <span className="flex items-center gap-1.5">
                                                                        <Clock3 className="size-3.5" />
                                                                        {activity.shift.name}
                                                                    </span>
                                                                </TooltipTrigger>
                                                            </Tooltip>
                                                        )}
                                                    </div>
                                                </div>

                                                {activity.can.update && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => {
                                                            setOpenEditDialog(true);
                                                            setSelectedActivity(activity);
                                                        }}
                                                    >
                                                        <Edit /> Edit
                                                    </Button>
                                                )}
                                            </div>

                                            {/* Cause & Action */}
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                {activity.cause && (
                                                    <div className="space-y-1.5">
                                                        <p className="text-xs font-semibold">Cause</p>

                                                        <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                                                            {activity.cause}
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="space-y-1.5">
                                                    <p className="text-xs font-semibold">Action Taken</p>

                                                    <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                                                        {activity.action_taken}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Notes */}
                                            {activity.notes && (
                                                <div className="bg-muted/40 rounded-md border p-3">
                                                    <p className="mb-1 text-xs font-semibold">Notes</p>

                                                    <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                                                        {activity.notes}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Images Carousel */}
                                            {activity.images && activity.images.length > 0 && (
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-xs font-semibold">Documentation</p>

                                                        <span className="text-muted-foreground text-xs">({activity.images.length} images)</span>
                                                    </div>

                                                    <Carousel
                                                        opts={{
                                                            align: 'start',
                                                            loop: activity.images.length > 3,
                                                        }}
                                                        className="mx-1"
                                                    >
                                                        <CarouselContent>
                                                            {activity.images.map((image, imageIndex) => {
                                                                const src = `/storage/${image.path}`;

                                                                return (
                                                                    <CarouselItem key={image.id} className="basis-full sm:basis-1/3 lg:basis-1/4">
                                                                        <div className="min-w-0 space-y-2">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => setSelectedImage(image)}
                                                                                className="group bg-muted focus-visible:ring-ring relative block w-full overflow-hidden rounded-md border focus-visible:ring-2 focus-visible:ring-offset-2"
                                                                                aria-label={`View image ${imageIndex + 1}`}
                                                                            >
                                                                                <img
                                                                                    src={src}
                                                                                    alt={image.original_name ?? image.category}
                                                                                    loading="lazy"
                                                                                    className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                                                />

                                                                                <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/25">
                                                                                    <ImageIcon className="size-6 text-white opacity-0 transition-opacity group-hover:opacity-100" />
                                                                                </div>
                                                                            </button>

                                                                            <div className="flex items-center justify-between gap-1">
                                                                                <Badge variant="secondary" className="text-[10px] capitalize">
                                                                                    {image.category ?? `${image.original_name?.substring(0, 8)}...`}
                                                                                </Badge>

                                                                                <span className="text-muted-foreground text-[10px]">
                                                                                    {imageIndex + 1}/{activity.images!.length}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </CarouselItem>
                                                                );
                                                            })}
                                                        </CarouselContent>

                                                        {activity.images.length > 4 && (
                                                            <>
                                                                <CarouselPrevious className="-left-4 size-7" />
                                                                <CarouselNext className="-right-4 size-7" />
                                                            </>
                                                        )}
                                                    </Carousel>
                                                </div>
                                            )}

                                            {/* People Information */}
                                            <div className="bg-muted/30 flex flex-col gap-4 rounded-md border p-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="flex items-start gap-2">
                                                    <UserRound className="text-muted-foreground size-4 shrink-0" />

                                                    <div className="min-w-0 space-y-0.5">
                                                        <p className="text-muted-foreground text-xs">Recorded by</p>

                                                        <Badge key={activity.recorder.name} variant="outline" className="font-normal">
                                                            {activity.recorder.name}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                <div className="flex min-w-0 items-start gap-2">
                                                    <UsersRound className="text-muted-foreground size-4 shrink-0" />

                                                    <div className="min-w-0 space-y-1">
                                                        <p className="text-muted-foreground text-xs">Technicians</p>

                                                        <div className="flex flex-wrap gap-1.5">
                                                            {activity.technicians && activity.technicians.length > 0 ? (
                                                                activity.technicians.map((technician) => (
                                                                    <Badge key={technician.id} variant="outline" className="font-normal">
                                                                        {technician.name}
                                                                    </Badge>
                                                                ))
                                                            ) : (
                                                                <span className="text-sm">N/A</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                            <div className="bg-muted flex size-12 items-center justify-center rounded-full">
                                <Wrench className="text-muted-foreground size-5" />
                            </div>

                            <p className="text-sm font-medium">No activity recorded</p>

                            <p className="text-muted-foreground max-w-sm text-xs">
                                Activity records will appear here once technicians start working on this Unplanned Report.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {selectedImage && <Lightbox image={selectedImage} onClose={() => setSelectedImage(null)} />}

            {selectedActivity && (
                <DialogAddUnplannedReportActivity
                    mode="edit"
                    open={openEditDialog}
                    activity={selectedActivity}
                    onOpenChange={setOpenEditDialog}
                    referenceData={referenceData}
                    unplannedReport={unplannedReport}
                />
            )}
        </>
    );
}
