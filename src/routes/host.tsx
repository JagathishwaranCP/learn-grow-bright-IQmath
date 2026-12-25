import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { loginPath } from "@/lib/auth-path";
import { addInboxItem } from "@/lib/inbox";
import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/host")({
  head: () => ({ meta: [{ title: "Host a competition | IQmath Technologies" }] }),
  component: HostPage,
});

function HostPage() {
  const { user } = useSession();
  const pushPath = usePushPath();
  const [name, setName] = useState("");
  const [overview, setOverview] = useState("");
  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_20rem] lg:py-12">
      <form
        className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!user) {
            pushPath(loginPath("/host"));
            return;
          }
          addInboxItem({
            kind: "host",
            name: user.name,
            email: user.email,
            title: name,
            body: overview,
          });
          setName("");
          setOverview("");
          toast.success("Competition draft sent to the admin inbox.");
        }}
      >
        <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">Host a competition</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Share the rounds, eligibility and timeline. Sign in to submit a draft for review.
        </p>
        <label className="mt-4 block text-sm">
          Competition name
          <Input className="mt-1" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label className="mt-3 block text-sm">
          Overview, rounds and eligibility
          <Textarea className="mt-1" value={overview} onChange={(event) => setOverview(event.target.value)} required />
        </label>
        <Button type="submit" className="mt-4 rounded-full">
          Submit for approval
        </Button>
      </form>
      <aside className="h-fit rounded-3xl border border-border bg-card p-4 sm:p-6">
        <h2 className="font-bold text-navy">What happens next</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Admins review drafts in the console and can publish an approved challenge as a catalog listing.
        </p>
      </aside>
    </div>
  );
}
