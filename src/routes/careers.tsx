import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { LiveContentPage } from "@/components/common/LiveContentPage";
import { Button } from "@/components/ui/button";
import { loginPath } from "@/lib/auth-path";
import { useCatalog } from "@/lib/catalog-context";
import { addInboxItem } from "@/lib/inbox";
import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/careers")({
  head: () => ({ meta: [{ title: "Careers | IQmath Technologies" }] }),
  component: CareersPage,
});

function CareersPage() {
  const { user } = useSession();
  const { content } = useCatalog();
  const pushPath = usePushPath();
  return (
    <div>
      <LiveContentPage id="careers" />
      <section className="container-page max-w-3xl pb-12">
        <h2 className="font-display text-2xl font-bold text-navy">Roles on this demo</h2>
        <div className="mt-4 space-y-4">
          {content.careers.map((role) => (
            <article key={role.id} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-bold text-navy">{role.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {role.team} · {role.location}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{role.summary}</p>
              <Button
                type="button"
                className="mt-4 rounded-full"
                onClick={() => {
                  if (!user) {
                    pushPath(loginPath("/careers"));
                    return;
                  }
                  addInboxItem({
                    kind: "career",
                    name: user.name,
                    email: user.email,
                    title: role.title,
                    body: role.summary,
                  });
                  toast.success("Interest saved for admin review.");
                }}
              >
                Register interest
              </Button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
