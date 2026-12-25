import { useRouter } from "@tanstack/react-router";
import { useCallback } from "react";

export function usePushPath() {
  const router = useRouter();
  return useCallback(
    (href: string) => {
      void router.navigate({ href });
    },
    [router],
  );
}
