import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import usePermissions from '@/hooks/use-permissions';
import { removeOrigin } from '@/lib/utils';
import { SharedData, type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { Badge } from './ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

const isActiveRoute = (href: string, pathname: string) => {
    const route = removeOrigin(href).replace(/\/+$/, '') || '/';

    // Exception: Analytics tidak boleh mengaktifkan Data Table
    if (route === '/unplanned-reports' && (pathname === '/unplanned-reports/analytics' || pathname.startsWith('/unplanned-reports/analytics/'))) {
        return false;
    }

    return pathname === route || pathname.startsWith(`${route}/`);
};

export function NavMain({ items = [], groupLabel = 'Menu' }: { items: NavItem[]; groupLabel?: string }) {
    const { can, hasAnyRole } = usePermissions();
    const { notifications } = usePage<SharedData>().props;
    const auditOpen = notifications.findings.audit_open;
    const abnormalityOpen = notifications.findings.abnormality_open;

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item: NavItem, index: number) => {
                    const roleAllowed = !item.roles || hasAnyRole(item.roles);
                    if (!roleAllowed) return null;

                    return item.subItems ? (
                        <Collapsible
                            key={index}
                            className="group/collapsible"
                            defaultOpen={item.subItems?.some((subItem) => window.location.pathname.startsWith(removeOrigin(subItem.href)))}
                        >
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton>
                                        {item.icon && <item.icon />}
                                        {item.title}
                                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                    {
                                        <SidebarMenuSub>
                                            {item.subItems.map((subItem) => {
                                                const shouldRender = !subItem.permission || can[subItem.permission] == true;
                                                const isActive = isActiveRoute(subItem.href, window.location.pathname);
                                                const finding = removeOrigin(subItem.href).replace('/', '');

                                                return shouldRender ? (
                                                    <SidebarMenuSubItem key={subItem.title}>
                                                        <SidebarMenuSubButton
                                                            asChild
                                                            isActive={isActive}
                                                            className={`${isActive ? 'font-medium' : undefined}`}
                                                        >
                                                            <Link href={subItem.href} prefetch>
                                                                {finding == 'audits' && auditOpen > 0 ? (
                                                                    <>
                                                                        {subItem.title}
                                                                        <Badge variant={'destructive'} className="h-5 w-2 text-[12px]">
                                                                            {auditOpen}
                                                                        </Badge>{' '}
                                                                    </>
                                                                ) : finding == 'abnormalities' && abnormalityOpen > 0 ? (
                                                                    <>
                                                                        {subItem.title}
                                                                        <Badge variant={'destructive'} className="h-5 text-[12px]">
                                                                            {abnormalityOpen}
                                                                        </Badge>{' '}
                                                                    </>
                                                                ) : (
                                                                    <>{subItem.title}</>
                                                                )}
                                                            </Link>
                                                        </SidebarMenuSubButton>
                                                    </SidebarMenuSubItem>
                                                ) : null;
                                            })}
                                        </SidebarMenuSub>
                                    }
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </Collapsible>
                    ) : !item.permission || can[item.permission] == true ? (
                        <SidebarMenuItem key={index}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActiveRoute(item.href, window.location.pathname)}
                                tooltip={{ children: item.title }}
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ) : null;
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
