import { useEffect } from "react";

import { usePushPath } from "@/lib/nav";

export function RedirectTo({ href, label }: { href: string; label: string }) {
  const pushPath = usePushPath();

  useEffect(() => {
    pushPath(href);
  }, [href, pushPath]);

  return <p className="container-page py-8 text-sm text-muted-foreground">Opening {label}…</p>;
}
