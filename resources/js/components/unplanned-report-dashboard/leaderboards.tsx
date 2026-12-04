import { Award, ClipboardList, Medal, Trophy, Users } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { Progress } from '@/components/ui/progress';
import { Leaderboards as LeaderboardsType, ReportingPersonnelRanking as ReportingPersonnelRankingType, TechnicianPerformanceRanking } from '@/types';

interface LeaderboardsProps {
    leaderboards: LeaderboardsType;
}

function RankIcon({ rank }: { rank: number }) {
    const icons = {
        1: <Trophy className="size-5 text-yellow-500" />,
        2: <Medal className="size-5 text-slate-400" />,
        3: <Award className="size-5 text-amber-700" />,
    };

    return (
        <div className="flex size-8 items-center justify-center">
            {rank <= 3 ? icons[rank as keyof typeof icons] : <span className="text-muted-foreground text-sm font-semibold">#{rank}</span>}
        </div>
    );
}

function SectionHeading({ title, description, icon }: { title: string; description: string; icon: React.ReactNode }) {
    return (
        <CardHeader className="flex flex-row items-start gap-3 space-y-0">
            <div className="bg-muted/40 rounded-lg border p-2">{icon}</div>

            <div className="min-w-0 space-y-1">
                <CardTitle className="text-base font-semibold">{title}</CardTitle>
                <p className="text-muted-foreground text-sm">{description}</p>
            </div>
        </CardHeader>
    );
}

function TechniciansRanking({ technicians }: { technicians: TechnicianPerformanceRanking[] }) {
    const maxScore = Math.max(...technicians.map((item) => item.performance_score), 1);

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <SectionHeading
                title="Technicians Performance Ranking"
                description="Ranking based on jobs completed and worked on by technicians."
                icon={<Users className="text-muted-foreground size-5" />}
            />

            <CardContent className="px-0 pb-0">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-16 pl-5">Rank</TableHead>
                                <TableHead className="min-w-47.5">Technician</TableHead>
                                <TableHead className="text-center">Jobs Done</TableHead>
                                <TableHead className="text-center">Completed</TableHead>
                                <TableHead className="text-center">In Progress</TableHead>
                                <TableHead className="min-w-47.5 pr-5">Performance Score</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {technicians.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                                        No technician data available.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                technicians.map((technician) => (
                                    <TableRow key={technician.id}>
                                        <TableCell className="pl-5">
                                            <RankIcon rank={technician.rank} />
                                        </TableCell>

                                        <TableCell className="font-medium">{technician.name}</TableCell>

                                        <TableCell className="text-center font-semibold tabular-nums">{technician.jobs_done}</TableCell>

                                        <TableCell className="text-center font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                                            {technician.completed}
                                        </TableCell>

                                        <TableCell className="text-center font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                                            {technician.in_progress}
                                        </TableCell>

                                        <TableCell className="pr-5">
                                            <div className="flex min-w-42.5 items-center gap-3">
                                                <Progress value={(technician.performance_score / maxScore) * 100} className="h-2 flex-1" />

                                                <span className="min-w-16.25 text-right text-sm font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                                                    {technician.performance_score} pts
                                                </span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}

function ReportingPersonnelRanking({ personnel }: { personnel: ReportingPersonnelRankingType[] }) {
    return (
        <Card className="gap-0 overflow-hidden py-0">
            <SectionHeading
                title="Reporting Personnel Ranking"
                description="Ranking based on the number of reports recorded by personnel."
                icon={<ClipboardList className="text-muted-foreground size-5" />}
            />

            <CardContent className="px-0 pb-0">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-16 pl-5">Rank</TableHead>
                                <TableHead className="min-w-47.5">Reporter</TableHead>
                                <TableHead className="text-center">Reports Recorded</TableHead>
                                <TableHead className="min-w-47.5">Documentation Share</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {personnel.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-muted-foreground h-24 text-center">
                                        No reporting personnel data available.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                personnel.map((person) => (
                                    <TableRow key={person.id}>
                                        <TableCell className="pl-5">
                                            <RankIcon rank={person.rank} />
                                        </TableCell>

                                        <TableCell className="font-medium">{person.name}</TableCell>

                                        <TableCell className="text-center font-semibold text-sky-600 tabular-nums dark:text-sky-400">
                                            {person.total_reports}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex min-w-40 items-center gap-3">
                                                <Progress value={person.percentage} className="h-2 flex-1" />

                                                <span className="min-w-12 text-sm tabular-nums">{person.percentage}%</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}

export function Leaderboards({ leaderboards }: LeaderboardsProps) {
    return (
        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
            <TechniciansRanking technicians={leaderboards.technicians} />

            <ReportingPersonnelRanking personnel={leaderboards.reporting_personnel} />
        </div>
    );
}
