import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { completeAdminResetFn } from "@/lib/admin.functions";
import { usePushPath } from "@/lib/nav";

export const Route = createFileRoute("/admin/reset/$token")({
  head: () => ({ meta: [{ title: "Set admin password | IQmath Technologies" }] }),
  component: AdminResetCompletePage,
});

function AdminResetCompletePage() {
  const { token } = Route.useParams();
  const pushPath = usePushPath();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <form
        className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-soft"
        onSubmit={(event) => {
          event.preventDefault();
          if (password !== confirm) {
            setError("Passwords do not match.");
            return;
          }
          setPending(true);
          setError(null);
          void completeAdminResetFn({ data: { token, password } }).then((result) => {
            setPending(false);
            if ("error" in result && result.error) {
              setError(result.error);
              return;
            }
            pushPath("/admin/login");
          });
        }}
      >
        <h1 className="font-display text-2xl font-bold text-navy">Set a new admin password</h1>
        <p className="mt-2 text-sm text-muted-foreground">This reset link can be used once and expires after 30 minutes.</p>
        <label className="mt-5 block text-sm">
          New password
          <Input
            className="mt-1"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <label className="mt-4 block text-sm">
          Confirm password
          <Input
            className="mt-1"
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            required
          />
        </label>
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="mt-5 w-full rounded-full" disabled={pending}>
          {pending ? "Please wait…" : "Save password"}
        </Button>
        <p className="mt-4 text-center text-sm">
          <AppLink href="/admin/login" className="font-medium text-primary">
            Back to admin login
          </AppLink>
        </p>
      </form>
    </div>
  );
}
