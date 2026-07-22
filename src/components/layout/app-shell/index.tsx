"use client";

import { useCallback, type CSSProperties, type ReactNode } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useAppStore } from "@/store/app/app.provider";

interface AppShellProps {
  children: ReactNode;
}

function AppShell({ children }: AppShellProps) {
  const sidebarOpen = useAppStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);
  const handleSidebarOpenChange = useCallback((open: boolean) => setSidebarOpen({ open }), [setSidebarOpen]);

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={handleSidebarOpenChange}
      style={{ "--sidebar-width": "15.5rem" } as CSSProperties}
    >
      <AppSidebar />
      <SidebarInset className="relative min-w-0">
        <AppHeader />
        <div className="flex min-h-[calc(100dvh-6.5rem)] min-w-0 flex-1 justify-center overflow-x-hidden overflow-y-auto px-3 pb-3 md:pl-2">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export { AppShell };
