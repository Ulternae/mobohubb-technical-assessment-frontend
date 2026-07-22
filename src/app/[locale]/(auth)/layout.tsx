import type { ReactNode } from "react";
import { redirect } from "@/i18n/navigation";
import { getServerSession } from "@/lib/auth/session";
import { AuthShell } from "@/components/layout/auth-shell";

interface AuthLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

const AuthLayout = async ({ children, params }: AuthLayoutProps) => {
  const { locale } = await params;
  const session = await getServerSession();

  if (session) {
    redirect({ href: "/tasks", locale });
  }

  return <AuthShell>{children}</AuthShell>;
};

export default AuthLayout;
