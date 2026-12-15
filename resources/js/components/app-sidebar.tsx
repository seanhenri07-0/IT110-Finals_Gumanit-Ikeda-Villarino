import { Link } from '@inertiajs/react';
import {
    Backpack,
    CloudSun,
    FolderGit2,
    House,
    LayoutGrid,
    MapPin,
    ShieldCheck,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Home',
        href: '/',
        icon: House,
    },
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Go-Bag',
        href: '/go-bag',
        icon: Backpack,
    },
    {
        title: 'Locations',
        href: '/locations',
        icon: MapPin,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Project repository',
        href: 'https://github.com/seanhenri07-0/IT110-Finals_Gumanit-Ikeda-Villarino',
        icon: FolderGit2,
    },
    {
        title: 'Weather by Open-Meteo',
        href: 'https://open-meteo.com/',
        icon: CloudSun,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="pt-4 pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-sidebar-accent rounded-xl"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <p className="text-sidebar-foreground/70 px-2 text-xs leading-snug group-data-[collapsible=icon]:hidden">
                    Prepare, stay safe and recover from every typhoon.
                </p>
            </SidebarHeader>

            <SidebarContent className="px-1">
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter className="gap-3 pb-4">
                {/* Status card: hidden when the sidebar is collapsed to icons */}
                <div className="bg-sidebar-accent text-sidebar-accent-foreground flex items-start gap-3 rounded-2xl p-3 group-data-[collapsible=icon]:hidden">
                    <span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-xl">
                        <ShieldCheck className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <p className="font-display text-sm font-bold">
                            No typhoon signal
                        </p>
                        <p className="text-sidebar-foreground/70 text-xs">
                            Check your saved locations for the latest forecast.
                        </p>
                    </div>
                </div>

                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>

            {/* Thin drag area to collapse or expand the sidebar */}
            <SidebarRail />
        </Sidebar>
    );
}
