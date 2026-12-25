import { createFileRoute } from "@tanstack/react-router";

import { AuthForm } from "@/components/app/AuthForm";
import { parseAuthSearch } from "@/lib/auth-path";

export const Route = createFileRoute("/signup")({
  validateSearch: parseAuthSearch,
  head: () => ({ meta: [{ title: "Sign up | IQmath Technologies" }] }),
  component: () => <AuthForm mode="signup" />,
});
