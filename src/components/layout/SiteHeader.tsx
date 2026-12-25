import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, LogIn, Menu, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { AppLink } from "@/components/common/AppLink";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { appCatalogPath, appItemHref } from "@/lib/app-path";
import { loginPath, withSearch } from "@/lib/auth-path";
import { itemHref } from "@/lib/catalog-index";
import { useCatalog } from "@/lib/catalog-context";
import { usePushPath } from "@/lib/nav";
import { planLabel } from "@/lib/plans";
import { useSession } from "@/lib/session";
import { navMenus, workspaceAccountLinks, workspaceNav } from "@/lib/site-data";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const { ready, user, logout } = useSession();
  const { items, features } = useCatalog();
  const pushPath = usePushPath();
  const pathname = useRouterState({ select: (route) => route.location.pathname });
  const location = useRouterState({
    select: (route) => withSearch(route.location.pathname, route.location.searchStr ?? ""),
  });
  const inWorkspace = Boolean(user) && pathname.startsWith("/dashboard");
  const signInHref = loginPath(location);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return items
      .filter((item) =>
        [item.title, item.summary, item.category, item.organiser, ...item.tags]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 6);
  }, [items, query]);

  useEffect(() => {
    const node = navRef.current;
    if (!node) return undefined;
    const close = () => setOpenMenu(null);
    node.addEventListener("mouseleave", close);
    return () => node.removeEventListener("mouseleave", close);
  }, []);

  const sectionHref = (href: string) => (user ? appCatalogPath(href) : href);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card pt-[env(safe-area-inset-top)]">
      <div className="container-page flex h-16 items-center gap-2 sm:gap-3">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="size-11 lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-[min(20rem,100%)] overflow-y-auto pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]"
          >
            <SheetTitle className="px-4 pt-4 text-navy">Menu</SheetTitle>
            <nav aria-label="Mobile" className="flex flex-col gap-1 px-2 pb-6">
              {inWorkspace
                ? workspaceNav.map((group) => (
                    <div key={group.title} className="py-2">
                      <p className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-primary">
                        <span className="h-3.5 w-1 rounded-full bg-primary" />
                        {group.title}
                      </p>
                      {group.items.map((item) => (
                        <AppLink
                          key={item.href}
                          href={item.href}
                          className="flex min-h-11 items-center gap-2 px-5 py-2 text-sm"
                          onClick={() => setOpen(false)}
                        >
                          <img src={item.icon} alt="" className="size-6 object-contain" />
                          {item.name}
                        </AppLink>
                      ))}
                    </div>
                  ))
                : navMenus.map((menu) => (
                    <div key={menu.label} className="py-2">
                      <AppLink
                        href={sectionHref(menu.href)}
                        className="flex min-h-11 items-center px-3 py-2 font-semibold text-navy"
                        onClick={() => setOpen(false)}
                      >
                        {menu.label}
                      </AppLink>
                      {menu.items.map((item) => (
                        <AppLink
                          key={item.href}
                          href={sectionHref(item.href)}
                          className="flex min-h-11 items-center px-5 py-2 text-sm"
                          onClick={() => setOpen(false)}
                        >
                          {item.name}
                        </AppLink>
                      ))}
                    </div>
                  ))}
              {features.explore && !inWorkspace ? (
                <AppLink href="/explore" className="flex min-h-11 items-center px-3 py-2" onClick={() => setOpen(false)}>
                  Explore
                </AppLink>
              ) : null}
              <AppLink href="/pricing" className="flex min-h-11 items-center px-3 py-2" onClick={() => setOpen(false)}>
                Pricing
              </AppLink>
              <AppLink href="/contact" className="flex min-h-11 items-center px-3 py-2" onClick={() => setOpen(false)}>
                Contact
              </AppLink>
              {!ready ? null : user ? (
                <div className="mt-2 border-t border-border pt-2">
                  <p className="px-3 py-1 text-sm font-semibold text-navy">{user.name}</p>
                  <p className="px-3 pb-2 text-xs text-muted-foreground">{planLabel(user.plan)} plan</p>
                  <AppLink href="/dashboard" className="flex min-h-11 items-center px-3 py-2" onClick={() => setOpen(false)}>
                    Dashboard
                  </AppLink>
                  {workspaceAccountLinks.map((link) => (
                    <AppLink
                      key={link.href}
                      href={link.href}
                      className="flex min-h-11 items-center px-3 py-2"
                      onClick={() => setOpen(false)}
                    >
                      {link.name}
                    </AppLink>
                  ))}
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center px-3 py-2 text-left"
                    onClick={() => {
                      setOpen(false);
                      logout();
                      pushPath("/");
                    }}
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <>
                  <AppLink href={signInHref} className="flex min-h-11 items-center px-3 py-2" onClick={() => setOpen(false)}>
                    Log in
                  </AppLink>
                  <AppLink href="/signup" className="flex min-h-11 items-center px-3 py-2" onClick={() => setOpen(false)}>
                    Sign up
                  </AppLink>
                </>
              )}
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex shrink-0 items-center" aria-label="IQmath Technologies home">
          <BrandLogo className="h-9 w-auto" />
        </Link>

        <nav ref={navRef} aria-label="Main" className="relative z-20 hidden items-center gap-1 lg:flex">
          {inWorkspace
            ? null
            : navMenus.map((menu) => (
                <SectionMenu
                  key={menu.label}
                  label={menu.label}
                  href={sectionHref(menu.href)}
                  items={menu.items.map((item) => ({ name: item.name, href: sectionHref(item.href) }))}
                  open={openMenu === menu.label}
                  onOpen={() => setOpenMenu(menu.label)}
                />
              ))}
          {features.explore && !inWorkspace ? (
            <AppLink
              href="/explore"
              className="rounded-md px-2 py-2 text-sm font-medium text-foreground/80 hover:bg-accent hover:text-navy xl:px-3"
              onMouseEnter={() => setOpenMenu(null)}
            >
              Explore
            </AppLink>
          ) : null}
        </nav>

        <div className="relative ml-auto hidden min-w-[11rem] flex-1 md:block md:max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground lg:top-2.5" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search catalog"
            className="rounded-full pl-9"
            aria-label="Global search"
          />
          {results.length > 0 ? (
            <div className="absolute top-11 z-50 w-full rounded-xl border border-border bg-card p-2 shadow-lift">
              {results.map((item) => (
                <AppLink
                  key={item.id}
                  href={user ? appItemHref(item) : itemHref(item)}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-accent"
                  onClick={() => setQuery("")}
                >
                  {item.title}
                </AppLink>
              ))}
              <AppLink
                href={`/search?q=${encodeURIComponent(query)}`}
                className="block px-3 py-2 text-sm font-medium text-primary"
                onClick={() => setQuery("")}
              >
                See all results
              </AppLink>
            </div>
          ) : null}
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Button asChild variant="ghost" size="icon" className="size-11 md:hidden" aria-label="Search">
            <Link to="/search" search={{ q: "" }}>
              <Search />
            </Link>
          </Button>
          {!ready ? (
            <span className="inline-block h-9 w-24" aria-hidden="true" />
          ) : user ? (
            <>
              <div className="hidden text-right xl:block">
                <p className="text-sm font-semibold text-navy">{user.name}</p>
                <p className="text-xs text-muted-foreground">{planLabel(user.plan)} plan</p>
              </div>
              <Button asChild className="hidden rounded-full px-4 lg:inline-flex">
                <AppLink href="/dashboard">Dashboard</AppLink>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="hidden rounded-full sm:inline-flex"
                onClick={() => {
                  logout();
                  pushPath("/");
                }}
              >
                Log out
              </Button>
            </>
          ) : (
            <Button asChild className="h-11 rounded-full px-4">
              <AppLink href={signInHref}>
                <LogIn />
                Login
              </AppLink>
            </Button>
          )}
          <Button asChild variant="outline" className="h-11 shrink-0 rounded-full px-3 sm:px-4">
            <AppLink href="/contact">Contact</AppLink>
          </Button>
        </div>
      </div>
    </header>
  );
}

function SectionMenu({
  label,
  href,
  items,
  open,
  onOpen,
}: {
  label: string;
  href: string;
  items: { name: string; href: string }[];
  open: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="relative">
      <AppLink
        href={href}
        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-foreground/80 hover:bg-accent hover:text-navy xl:px-3"
        aria-haspopup="true"
        aria-expanded={open}
        onMouseEnter={onOpen}
        onFocus={onOpen}
      >
        {label}
        <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
      </AppLink>
      {open ? (
        <div className="absolute top-full left-0 z-50 min-w-56 pt-2">
          <div className="rounded-xl border border-border bg-card p-2 shadow-lift">
            <AppLink
              href={href}
              className="block cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-navy hover:bg-accent"
            >
              All {label}
            </AppLink>
            {items.map((item) => (
              <AppLink
                key={item.href}
                href={item.href}
                className="block cursor-pointer rounded-lg px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-navy"
              >
                {item.name}
              </AppLink>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
