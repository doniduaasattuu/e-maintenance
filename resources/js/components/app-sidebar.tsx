import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { UI_STRINGS } from '@/lib/ui-strings';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    BadgeCheck,
    Bot,
    Building2,
    DatabaseIcon,
    FolderOpen,
    Hand,
    Layers,
    LayoutGrid,
    ScanQrCodeIcon,
    ScanSearch,
    Sparkles,
    TextSearch,
    Users2,
    Wrench,
} from 'lucide-react';
import AppLogo from './app-logo';

const strings = UI_STRINGS;
const mainNavItems: NavItem[] = [
    {
        title: strings?.DASHBOARD?.label ?? 'Dashboard',
        href: route('dashboard'),
        icon: LayoutGrid,
    },
    {
        title: strings?.QR_SCANNER?.label ?? 'QR Scanner',
        href: route('qr-scanner'),
        icon: ScanQrCodeIcon,
    },
    {
        title: 'Master Data',
        href: '#',
        icon: DatabaseIcon,
        subItems: [
            {
                title: strings?.FUNCTIONAL_LOCATION?.label ?? 'Functional Location',
                href: route('functional-locations.index'),
                permission: 'index_functionallocation',
            },
            {
                title: strings?.EQUIPMENT?.label ?? 'Equipment',
                href: route('equipments.index'),
                permission: 'index_equipment',
            },
            {
                title: strings?.MATERIAL?.label ?? 'Material',
                href: route('materials.index'),
                permission: 'index_material',
            },
        ],
    },
    {
        title: 'Reference Data',
        href: '#',
        icon: Layers,
        roles: ['Admin'],
        subItems: [
            {
                title: strings?.PLANT?.label ?? 'Plant',
                href: route('plants.index'),
                permission: 'index_plant',
            },
            {
                title: strings?.EQUIPMENT_HISTORY?.label ?? 'Equipment History',
                href: route('equipment-histories.index'),
                permission: 'index_installdismantlehistory',
            },
            {
                title: strings?.EQUIPMENT_CLASS?.label ?? 'Equipment Class',
                href: route('equipment-classes.index'),
                permission: 'index_equipmentclass',
            },
            {
                title: strings?.EQUIPMENT_STATUS?.label ?? 'Equipment Status',
                href: route('equipment-statuses.index'),
                permission: 'index_equipmentstatus',
            },
            {
                title: strings?.EQUIPMENT_TYPE?.label ?? 'Equipment Type',
                href: route('equipment-types.index'),
                permission: 'index_equipmenttype',
            },
            {
                title: strings?.MATERIAL_UNIT?.label ?? 'Material Unit',
                href: route('material-units.index'),
                permission: 'index_materialunit',
            },
            {
                title: strings?.MATERIAL_TYPE?.label ?? 'Material Type',
                href: route('material-types.index'),
                permission: 'index_materialtype',
            },
            {
                title: strings?.FINDING_TYPE?.label ?? 'Finding Type',
                href: route('finding-types.index'),
                permission: 'index_findingtype',
            },
            {
                title: strings?.FINDING_CLAUSE?.label ?? 'Finding Clause',
                href: route('finding-clauses.index'),
                permission: 'index_findingclause',
            },
            {
                title: strings?.FINDING_STATUS?.label ?? 'Finding Status',
                href: route('finding-statuses.index'),
                permission: 'index_findingstatus',
            },
            {
                title: strings?.FINDING_PRIORITY?.label ?? 'Finding Priority',
                href: route('finding-priorities.index'),
                permission: 'index_findingpriority',
            },
            {
                title: strings?.CAUSE_CODE?.label ?? 'Cause Code',
                href: route('cause-codes.index'),
                permission: 'index_causecode',
            },
            {
                title: strings?.IMPROVEMENT_CATEGORY?.label ?? 'Improvement Category',
                href: route('improvement-categories.index'),
                permission: 'index_improvementcategory',
            },
            {
                title: strings?.IMPROVEMENT_STATUS?.label ?? 'Improvement Status',
                href: route('improvement-statuses.index'),
                permission: 'index_improvementstatus',
            },
        ],
    },
    {
        title: 'Finding',
        href: '#',
        icon: ScanSearch,
        subItems: [
            {
                title: strings?.AUDIT?.label ?? 'Audit',
                href: route('audits.index'),
                icon: TextSearch,
                permission: 'index_audit',
            },
            {
                title: strings?.ABNORMALITY?.label ?? 'Abnormality',
                href: route('abnormalities.index'),
                permission: 'index_abnormality',
            },
            {
                title: strings?.ARCHIVED_FINDING?.label ?? 'Archived',
                href: route('findings.archived'),
                permission: 'index_finding',
            },
            {
                title: strings?.MOM?.label ?? 'Minutes of Meeting',
                href: route('findings.mom'),
                permission: 'index_finding',
            },
            {
                title: strings?.DELETED_FINDING?.label ?? 'Deleted',
                href: route('findings.deleted'),
                permission: 'index_finding',
            },
        ],
    },
    {
        title: 'Unplanned Report',
        href: '#',
        icon: Wrench,
        subItems: [
            {
                title: 'Data Table',
                href: route('unplanned-reports.index'),
                permission: 'index_unplannedreport',
            },
            {
                title: 'Analytics',
                href: route('unplanned-reports.analytics'),
                permission: 'index_unplannedreport',
            },
        ],
    },
    {
        title: strings?.IMPROVEMENT?.label ?? 'Improvement',
        href: route('improvements.index'),
        icon: Sparkles,
        permission: 'index_improvement',
    },
    {
        title: strings?.REPOSITORY?.label ?? 'Document Control',
        href: route('repositories.index'),
        icon: FolderOpen,
        permission: 'index_repository',
    },
];

const otherNavItems: NavItem[] = [
    {
        title: 'AI Assistant',
        href: route('chat'),
        icon: Bot,
        permission: 'index_aiassistant',
    },
];

const footerNavItems: NavItem[] = [
    {
        title: strings?.USER?.label ?? 'User',
        href: route('users.index'),
        icon: Users2,
        permission: 'index_user',
    },
    {
        title: strings?.ROLE?.label ?? 'Role',
        href: route('roles.index'),
        icon: BadgeCheck,
        permission: 'index_role',
    },
    {
        title: strings?.PERMISSION?.label ?? 'Permission',
        href: route('permissions.index'),
        icon: Hand,
        permission: 'index_role',
    },
    {
        title: strings?.ORGANIZATION?.label ?? 'Organization',
        href: route('departments.index'),
        icon: Building2,
        permission: 'index_department',
        children: [route('departments.index'), route('divisions.index'), route('work-centers.index')],
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
                <NavMain groupLabel="Advanced" items={otherNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
