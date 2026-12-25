import { useRouter } from "@tanstack/react-router";
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from "react";

import { cn } from "@/lib/utils";

type AppLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children" | "onClick">;

function isInternalHref(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}

export const AppLink = forwardRef<HTMLAnchorElement, AppLinkProps>(function AppLink(
  { href, className, children, onClick, onFocus, onMouseEnter, onTouchStart, ...props },
  ref,
) {
  const router = useRouter();

  const preload = () => {
    if (!isInternalHref(href)) return;
    const to = href.split("#")[0]?.split("?")[0] ?? href;
    void router.preloadRoute({ to });
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    if (!isInternalHref(href)) return;
    event.preventDefault();
    void router.navigate({ href });
  };

  const handleMouseEnter = (event: MouseEvent<HTMLAnchorElement>) => {
    onMouseEnter?.(event);
    preload();
  };

  const handleFocus = (event: FocusEvent<HTMLAnchorElement>) => {
    onFocus?.(event);
    preload();
  };

  const handleTouchStart = (event: TouchEvent<HTMLAnchorElement>) => {
    onTouchStart?.(event);
    preload();
  };

  return (
    <a
      ref={ref}
      href={href}
      className={cn("cursor-pointer", className)}
      {...props}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onFocus={handleFocus}
      onTouchStart={handleTouchStart}
    >
      {children}
    </a>
  );
});
