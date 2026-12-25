import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";

import { AppLink } from "@/components/common/AppLink";
import { RequireAuth } from "@/components/app/RequireAuth";
import { planLabel } from "@/lib/plans";
import { useSession } from "@/lib/session";
import { workspaceAccountLinks, workspaceNav } from "@/lib/site-data";
import { cn } from "@/lib/utils";

type WorkspaceLink = { name: string; href: string; icon: string };

export function DashboardShell({
  title,
  children,
  padded = true,
}: {
  title?: string;
  children: ReactNode;
  padded?: boolean;
}) {
  const { user } = useSession();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <RequireAuth>
      <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <aside className="hidden overflow-hidden border-r border-border bg-card lg:sticky lg:top-16 lg:flex lg:h-[calc(100dvh-4rem)] lg:flex-col">
          <div className="shrink-0 border-b border-border px-4 py-3">
            <p className="font-semibold text-navy">{user?.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{planLabel(user?.plan)} plan</p>
          </div>
          <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-2" aria-label="Workspace">
            {workspaceNav.map((group) => (
              <NavGroup key={group.title} title={group.title} links={group.items} pathname={pathname} />
            ))}
          </nav>
          <div className="shrink-0 border-t border-border px-3 py-2">
            <NavGroup title="Account" links={workspaceAccountLinks} pathname={pathname} />
          </div>
        </aside>
        <div className="min-w-0">
          <div className="chip-row px-3 py-2 lg:hidden">
            {workspaceNav.flatMap((group) =>
              group.items.map((link) => (
                <MobileChip key={link.href} href={link.href} label={link.name} icon={link.icon} pathname={pathname} />
              )),
            )}
            {workspaceAccountLinks.map((link) => (
              <MobileChip key={link.href} href={link.href} label={link.name} icon={link.icon} pathname={pathname} />
            ))}
          </div>
          <section className={padded ? "container-page py-3 lg:py-4" : undefined}>
            {title ? <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">{title}</h1> : null}
            <div className={title ? "mt-4 min-w-0" : "min-w-0"}>{children}</div>
          </section>
        </div>
      </div>
    </RequireAuth>
  );
}

function isActive(href: string, pathname: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function MobileChip({
  href,
  label,
  icon,
  pathname,
}: {
  href: string;
  label: string;
  icon: string;
  pathname: string;
}) {
  const active = isActive(href, pathname);
  return (
    <AppLink
      href={href}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-sm",
        active ? "border-primary bg-primary-soft font-semibold text-primary" : "border-border bg-card text-navy",
      )}
    >
      <img src={icon} alt="" className="size-5 object-contain" />
      {label}
    </AppLink>
  );
}

function NavGroup({
  title,
  links,
  pathname,
}: {
  title: string;
  links: readonly WorkspaceLink[];
  pathname: string;
}) {
  return (
    <div className="mb-3">
      <p className="flex items-center gap-2 px-2 text-xs font-bold tracking-wide text-primary uppercase">
        <span className="h-3.5 w-1 rounded-full bg-primary" />
        {title}
      </p>
      <div className="mt-1 flex flex-col gap-0.5">
        {links.map((link) => {
          const active = isActive(link.href, pathname);
          return (
            <AppLink
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent",
                active ? "bg-primary-soft font-semibold text-primary" : "text-foreground",
              )}
            >
              <img src={link.icon} alt="" className="size-7 shrink-0 object-contain" />
              {link.name}
            </AppLink>
          );
        })}
      </div>
    </div>
  );
}
