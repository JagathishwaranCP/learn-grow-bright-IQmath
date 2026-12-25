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

export const Route = createFileRoute("/mentor/apply")({
  head: () => ({ meta: [{ title: "Become a mentor | IQmath Technologies" }] }),
  component: MentorApply,
});

function MentorApply() {
  const { user } = useSession();
  const pushPath = usePushPath();
  const [domain, setDomain] = useState("");
  const [experience, setExperience] = useState("");
  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_20rem] lg:py-12">
      <form
        className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!user) {
            pushPath(loginPath("/mentor/apply"));
            return;
          }
          addInboxItem({
            kind: "mentor",
            name: user.name,
            email: user.email,
            title: domain,
            body: experience,
          });
          setDomain("");
          setExperience("");
          toast.success("Mentor application sent to the admin inbox.");
        }}
      >
        <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">Become a mentor</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tell us your domain and the sessions you can run. Sign in to submit an application.
        </p>
        <label className="mt-4 block text-sm">
          Domain
          <Input className="mt-1" value={domain} onChange={(event) => setDomain(event.target.value)} required />
        </label>
        <label className="mt-3 block text-sm">
          Experience and services
          <Textarea
            className="mt-1"
            value={experience}
            onChange={(event) => setExperience(event.target.value)}
            required
          />
        </label>
        <Button type="submit" className="mt-4 rounded-full">
          Submit application
        </Button>
      </form>
      <aside className="h-fit rounded-3xl border border-border bg-card p-4 sm:p-6">
        <h2 className="font-bold text-navy">Mentor listings</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Admins review applications in the hidden console, then publish mentor profiles in Learn.
        </p>
      </aside>
    </div>
  );
}
