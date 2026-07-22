"use client";

import { CoreClock, CoreHouse } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import type { NavigationGroup } from "./app-sidebar.types";
import { SidebarNavigationItem } from "./sidebar-navigation-item";
import { Logo } from "@/components/common/logo";
import { useAppStore } from "@/store/app/app.provider";
import { authClient } from "@/lib/auth/client";
import { AppPreferences } from "@/components/common/app-preferences";

const AppSidebar = () => {
  const pathname = usePathname();

  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("layout.sidebar");
  const tRoutes = useTranslations("common.routes");

  const activeOrganization = useAppStore((state) => state.activeOrganization);
  const { setOpenMobile } = useSidebar();

  const { data: session } = authClient.useSession();
  const isAuthenticated = Boolean(session);

  const closeMobileSidebar = () => {
    setOpenMobile(false);
  };

  const navigationGroups: NavigationGroup[] = [
    {
      items: [
        {
          label: tRoutes("dashboard"),
          href: "/",
          icon: CoreHouse,
        },
      ],
    },
    {
      label: tSidebar("content"),
      items: [
        {
          label: tRoutes("tasks"),
          href: "/tasks",
          icon: CoreClock,
          requiresAuth: true,
        },
      ],
    },
  ];

  return (
    <Sidebar variant="floating">
      <SidebarHeader className="h-[4.25rem] justify-center border-b border-sidebar-border p-3">
        <Link
          href="/"
          className="flex h-8 min-w-0 items-center gap-2 overflow-hidden rounded-md px-1 outline-none transition-[gap] focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-2 [[data-state=collapsed]_&]:justify-center [[data-state=collapsed]_&]:gap-0 [[data-state=collapsed]_&]:px-0"
          onClick={closeMobileSidebar}
        >
          <span className="inline-flex size-7 flex-none items-center justify-center rounded-md border border-[color-mix(in_srgb,var(--sidebar-primary)_35%,transparent)] bg-sidebar-primary">
            <Logo className="size-5 fill-sidebar-primary-foreground" />
          </span>
          <div className="w-full min-w-0 overflow-hidden whitespace-nowrap opacity-100 transition-[width,opacity] duration-300 [[data-state=collapsed]_&]:w-0 [[data-state=collapsed]_&]:opacity-0">
            <span className="block truncate text-xs/none font-semibold uppercase tracking-wide">
              {tCommon("brand")}
            </span>
            <p className="truncate text-xs/tight text-muted-foreground">
              {activeOrganization?.name ?? tSidebar("active_workspace")}
            </p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {navigationGroups.map((group, groupIndex) => (
          <SidebarGroup key={group.label ?? groupIndex}>
            {group.label && (
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            )}

            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarNavigationItem
                    key={item.href}
                    item={item}
                    pathname={pathname}
                    isAuthenticated={isAuthenticated}
                    onNavigate={closeMobileSidebar}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <AppPreferences className="justify-end" />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
};

export { AppSidebar };
