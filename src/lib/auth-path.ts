export function loginPath(next: string) {
  const safe = safeNextPath(next);
  if (!safe) return "/login";
  return `/login?next=${encodeURIComponent(safe)}`;
}

export function withSearch(pathname: string, searchStr: string | undefined) {
  if (!searchStr || searchStr === "?") return pathname;
  return `${pathname}${searchStr.startsWith("?") ? searchStr : `?${searchStr}`}`;
}

export function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  if (value === "/login" || value.startsWith("/login?") || value.startsWith("/login/")) return null;
  if (value === "/signup" || value.startsWith("/signup?") || value.startsWith("/signup/")) return null;
  return value;
}

export function readNextFromSearch(searchStr: string | undefined) {
  const raw = searchStr ?? "";
  const query = raw.startsWith("?") ? raw.slice(1) : raw;
  return safeNextPath(new URLSearchParams(query).get("next"));
}

export function isAuthPath(pathname: string) {
  return pathname === "/login" || pathname === "/signup";
}

export function parseAuthSearch(search: Record<string, unknown>) {
  const next = typeof search["next"] === "string" ? safeNextPath(search["next"]) : null;
  return next ? { next } : {};
}

export function destinationAfterAuth(
  onboarded: boolean,
  next: string | null,
  role?: "student" | "mentor" | "organizer" | "admin",
) {
  if (role === "admin") return "/admin";
  if (!onboarded) {
    return next ? `/onboarding?next=${encodeURIComponent(next)}` : "/onboarding";
  }
  return next ?? "/dashboard";
}
