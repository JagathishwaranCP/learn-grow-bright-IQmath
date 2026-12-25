import { useRouterState } from "@tanstack/react-router";
import { BookOpen, Compass, Home, Target, Trophy, UserRound } from "lucide-react";

import { AppLink } from "@/components/common/AppLink";
import { useCatalog } from "@/lib/catalog-context";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/practice", label: "Practice", icon: Target },
  { href: "/compete", label: "Compete", icon: Trophy },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function MobileBottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { features } = useCatalog();
  const { user } = useSession();
  const inWorkspace = Boolean(user) && pathname.startsWith("/dashboard");
  const baseItems = inWorkspace
    ? [
        { href: "/dashboard", label: "Dashboard", icon: Home },
        { href: "/dashboard/catalog/learn/courses", label: "Courses", icon: BookOpen },
        { href: "/dashboard/catalog/practice/skills", label: "Skills", icon: Target },
        { href: "/dashboard/catalog/compete/competitions", label: "Compete", icon: Trophy },
        { href: "/dashboard/profile", label: "Profile", icon: UserRound },
      ]
    : user
      ? items.map((item) => (item.href === "/profile" ? { href: "/dashboard", label: "Dashboard", icon: UserRound } : item))
      : items;
  const visibleItems =
    inWorkspace || features.explore
      ? baseItems
      : baseItems.map((item) =>
          item.href === "/explore" ? { href: "/learn", label: "Learn", icon: BookOpen } : item,
        );

  return (
    <nav
      aria-label="Mobile primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {visibleItems.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <AppLink
                href={item.href}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <item.icon className="size-5" />
                {item.label}
              </AppLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
