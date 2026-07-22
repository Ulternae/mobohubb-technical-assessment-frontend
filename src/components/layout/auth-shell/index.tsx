import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { AppPreferences } from "@/components/common/app-preferences";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/common/logo";

interface AuthShellProps {
  children: ReactNode;
}

const AuthShell = async ({ children }: AuthShellProps) => {
  const [tCommon, tAuth] = await Promise.all([
    getTranslations("common"),
    getTranslations("auth.shell"),
  ]);
  const brand = tCommon("brand");

  return (
    <main className="flex min-h-dvh flex-col overflow-x-hidden px-4 py-10 sm:px-8 sm:py-14 md:px-16 xl:grid xl:grid-cols-[minmax(0,5fr)_minmax(0,5fr)] xl:grid-rows-[1fr] xl:gap-4">
      <section className="flex min-h-[calc(100dvh-5rem)] min-w-0 flex-col sm:min-h-[calc(100dvh-7rem)] xl:h-full xl:min-h-0">
        <Link
          href="/"
          className="inline-flex items-center gap-1 self-start text-base font-semibold text-foreground uppercase tracking-wide transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          aria-label={brand}
        >
          <Logo className="size-6" />
          <span>{brand}</span>
        </Link>

        <div className="grid w-full max-w-[480px] flex-1 place-content-center self-center">
          {children}
        </div>

        <AppPreferences className="mt-6 self-end xl:hidden" />
      </section>

      <aside
        className="relative hidden min-h-dvh min-w-0 flex-col justify-between overflow-hidden xl:-my-14 xl:mr-[-4rem] xl:ml-16 xl:flex xl:px-16 xl:py-14"
        aria-label={brand}
      >
        <div className="absolute inset-0 z-0 border-l border-border bg-[radial-gradient(circle_at_20%_10%,color-mix(in_srgb,var(--primary)_18%,transparent),transparent_35%),linear-gradient(140deg,var(--background),color-mix(in_srgb,var(--muted)_75%,transparent))] dark:bg-[radial-gradient(circle_at_20%_10%,color-mix(in_srgb,var(--primary)_28%,transparent),transparent_35%),linear-gradient(140deg,var(--background),color-mix(in_srgb,var(--muted)_35%,transparent))]">
          <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(color-mix(in_srgb,var(--foreground)_8%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--foreground)_8%,transparent)_1px,transparent_1px)] [background-size:36px_36px]" />
        </div>
        <section className="z-10 flex w-full max-w-[560px] flex-col gap-1 self-start rounded-xl border border-border/80 bg-background/45 p-6 shadow-[0_18px_60px_rgb(0_0_0/0.18)] backdrop-blur-md dark:bg-background/30">
          <h1 className="font-bold tracking-normal text-foreground uppercase">
            {tAuth("title")}
          </h1>
          <p className="text-xs max-w-[36rem] leading-tight text-muted-foreground">
            {tAuth("description")}
          </p>
        </section>
        <AppPreferences className="z-10 self-end" />
      </aside>
    </main>
  );
};

export { AuthShell };
