import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdminSessionFn, loginAdminFn } from "@/lib/admin.functions";
import { useAdminSession } from "@/lib/admin-session";
import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/admin/login")({
  beforeLoad: async () => {
    const session = await getAdminSessionFn();
    return { admin: session };
  },
  head: () => ({ meta: [{ title: "Admin login | IQmath Technologies" }] }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { admin, refresh } = useAdminSession();
  const { ready: sessionReady, findUserByEmail } = useSession();
  const pushPath = usePushPath();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (admin) pushPath("/admin");
  }, [admin, pushPath]);

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <form
        className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-soft"
        onSubmit={(event) => {
          event.preventDefault();
          setPending(true);
          setError(null);
          if (sessionReady && findUserByEmail(email)) {
            setPending(false);
            setError("Access Denied. Use the Learner Portal for student login.");
            return;
          }
          void loginAdminFn({ data: { email, password } }).then(async (result) => {
            setPending(false);
            if ("error" in result && result.error) {
              setError(result.error);
              return;
            }
            await refresh();
            pushPath("/admin");
          });
        }}
      >
        <h1 className="font-display text-2xl font-bold text-navy">Admin login</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page is not linked from the public site. Use a staff account from the admin database.
        </p>
        <label className="mt-5 block text-sm">
          Email
          <Input
            className="mt-1"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="mt-4 block text-sm">
          Password
          <Input
            className="mt-1"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="mt-5 w-full rounded-full" disabled={pending}>
          {pending ? "Please wait…" : "Log in"}
        </Button>
        <p className="mt-4 text-center text-sm">
          <AppLink href="/admin/reset" className="font-medium text-primary">
            Reset admin password
          </AppLink>
        </p>
      </form>
    </div>
  );
}
