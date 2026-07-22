import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "@/i18n/navigation";
import { getServerSession } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";
import { AppStoreProvider } from "@/store/app/app.provider";
import {
  SIDEBAR_COOKIE_NAME,
  SIDEBAR_DEFAULT_OPEN,
} from "@/store/app/sidebar/sidebar.constants";

interface AppLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

const AppLayout = async ({ children, params }: AppLayoutProps) => {
  const [{ locale }, cookieStore] = await Promise.all([
    params,
    cookies(),
  ]);
  const session = await getServerSession();

  if (!session) {
    redirect({ href: "/login", locale });
  }

  const sidebarCookie = cookieStore.get(SIDEBAR_COOKIE_NAME)?.value;
  const sidebarOpen =
    sidebarCookie === "true"
      ? true
      : sidebarCookie === "false"
        ? false
        : SIDEBAR_DEFAULT_OPEN;

  return (
    <AppStoreProvider initialState={{ sidebarOpen }}>
      <AppShell>{children}</AppShell>
    </AppStoreProvider>
  );
};

export default AppLayout;
