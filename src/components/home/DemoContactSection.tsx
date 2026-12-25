import { useState } from "react";
import { toast } from "sonner";

import { ContactForm } from "@/components/common/ContactForm";
import { AppLink } from "@/components/common/AppLink";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { usePushPath } from "@/lib/nav";
import { DEMO_EMAIL, DEMO_PASSWORD, useSession } from "@/lib/session";

export function DemoContactSection() {
  const { user, login } = useSession();
  const pushPath = usePushPath();
  const [pending, setPending] = useState(false);

  const startDemo = () => {
    setPending(true);
    void login(DEMO_EMAIL, DEMO_PASSWORD, true).then((message) => {
      setPending(false);
      if (message) {
        toast.error(message);
        return;
      }
      pushPath("/dashboard");
    });
  };

  return (
    <section id="contact" className="scroll-mt-20 bg-card pb-6">
      <div className="container-page grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Reveal>
          <article className="flex h-full flex-col rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6">
            <div className="flex items-center gap-2">
              <span className="h-6 w-1 rounded-full bg-primary" />
              <h2 className="font-display text-2xl font-bold text-navy">Free demo</h2>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Get a free demo of the student workspace. Open courses, practice, competitions and the dashboard without
              creating a new account.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-navy">
              <li>Browse the signed-in workspace as a learner</li>
              <li>Try enroll, practice, challenges and profile flows</li>
              <li>No payment is needed to start the demo</li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-2">
              {user ? (
                <Button asChild className="rounded-full">
                  <AppLink href="/dashboard">Open dashboard</AppLink>
                </Button>
              ) : (
                <Button type="button" className="rounded-full" disabled={pending} onClick={startDemo}>
                  {pending ? "Opening demo…" : "Get a free demo"}
                </Button>
              )}
              <Button asChild variant="outline" className="rounded-full">
                <AppLink href="/signup">Create free account</AppLink>
              </Button>
            </div>
          </article>
        </Reveal>
        <Reveal delay={0.08}>
          <ContactForm
            title="Contact"
            intro="Ask about plans, a free demo, mentoring or hosting. Send a message and the team will follow up."
          />
        </Reveal>
      </div>
    </section>
  );
}
