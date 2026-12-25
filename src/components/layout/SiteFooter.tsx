import { useRouterState } from "@tanstack/react-router";

import { AppLink } from "@/components/common/AppLink";
import { BrandLogo } from "@/components/common/BrandLogo";
import { useCatalog } from "@/lib/catalog-context";
import { areas, footerLinks } from "@/lib/site-data";

export function SiteFooter() {
  const { features } = useCatalog();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const inWorkspace = pathname.startsWith("/dashboard");
  const visibleLinks = footerLinks.filter((link) => {
    if (link.href === "/explore") return features.explore && !inWorkspace;
    if (link.href === "/support") return features.support;
    return true;
  });

  return (
    <footer className="bg-navy pb-[calc(5rem+env(safe-area-inset-bottom))] text-navy-foreground lg:pb-0">
      <div className="container-page grid grid-cols-2 gap-6 py-8 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div className="col-span-2 lg:col-span-1">
          <span className="inline-flex rounded-xl bg-card px-3 py-2">
            <BrandLogo className="h-8 w-auto" />
          </span>
          <p className="mt-4 max-w-xs text-sm text-navy-muted">
            Learn, practise, compete and get job-ready in one place.
          </p>
        </div>
        {areas.map((area) => (
          <div key={area.id}>
            <h3 className="text-sm font-semibold">
              <AppLink href={area.href} className="hover:text-brand-green">
                {area.title}
              </AppLink>
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-navy-muted">
              {area.items.map((item) => (
                <li key={item.href}>
                  <AppLink href={item.href} className="inline-flex min-h-11 items-center hover:text-navy-foreground">
                    {item.name}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="container-page flex flex-col gap-2 py-4 text-sm text-navy-muted">
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {visibleLinks.map((link) => (
              <AppLink key={link.href} href={link.href} className="inline-flex min-h-11 items-center hover:text-navy-foreground">
                {link.label}
              </AppLink>
            ))}
          </div>
          <p>© IQmath Technologies. All rights reserved.</p>
          <p>
            Photos from{" "}
            <a href="https://www.freepik.com" className="underline hover:text-navy-foreground" rel="noreferrer">
              Freepik
            </a>
            . Illustrations by{" "}
            <a href="https://storyset.com/" className="underline hover:text-navy-foreground" rel="noreferrer">
              Storyset
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
