import { ArrowLeft, Monitor } from "lucide-react";

import { EmptyState } from "@/components/app/EmptyState";
import { PracticeProgress } from "@/components/practice/PracticeProgress";
import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { useActivity } from "@/lib/activity";
import { appCatalogPath, type Surface } from "@/lib/app-path";
import { loginPath } from "@/lib/auth-path";
import { getItem } from "@/lib/catalog-index";
import { useCatalog } from "@/lib/catalog-context";
import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

export function MockTestDetailPage({
  slug,
  surface = "public",
}: {
  slug: string;
  surface?: Surface;
}) {
  const item = getItem("mock-test", slug);
  const { content } = useCatalog();
  const { user } = useSession();
  const { state } = useActivity();
  const pushPath = usePushPath();
  const test = content.tests[slug];

  if (!item || !test) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Mock test not found" note="This sample test is not in the catalog." />
      </div>
    );
  }

  const start = () => {
    const path = `/practice/tests/${slug}/attempt`;
    if (!user) {
      pushPath(loginPath(path));
      return;
    }
    if (surface === "public") {
      pushPath(appCatalogPath(`/practice/tests/${slug}`));
      return;
    }
    pushPath(path);
  };

  return (
    <div className="bg-background pb-8">
      <div className="container-page py-4">
        <div className="flex items-center gap-2">
          <AppLink
            href={surface === "app" ? "/dashboard/catalog/practice/tests" : "/practice/tests"}
            className="rounded-full p-2 hover:bg-accent"
            aria-label="Back to mock tests"
          >
            <ArrowLeft className="size-5" />
          </AppLink>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">{item.title}</h1>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{item.summary}</p>

        <section className="mt-6">
          <h2 className="font-display text-xl font-bold text-navy">Practice for {item.title}</h2>
          <article className="mt-4 flex flex-col rounded-2xl border border-border bg-card p-4 shadow-soft">
            <h3 className="font-display text-lg font-bold text-primary">Technical Test</h3>
            <p className="mt-1 text-sm text-muted-foreground">Timed questions in the same format as your assessment.</p>
            <div className="mt-4 flex items-start gap-3 rounded-xl p-2">
              <span className="mt-0.5 flex size-8 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Monitor className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-navy">{item.title}</span>
                <span className="text-sm text-muted-foreground">
                  {test.questions.length} Questions · {test.minutes} mins
                </span>
              </span>
            </div>
            <Button type="button" className="mt-4 w-full rounded-full" onClick={start}>
              {!user ? "Sign in to take mock test" : surface === "public" ? "Open in workspace" : "Take Mock Test"}
              <span aria-hidden="true">↗</span>
            </Button>
          </article>
        </section>

        {user ? (
          <PracticeProgress
            testResults={state.results.filter((result) => result.testId === item.id)}
            interviewResults={[]}
            skills={[
              { title: "Percentages", href: "/practice/skills/percentages" },
              { title: "Logical Puzzles", href: "/practice/skills/logical-puzzles" },
            ]}
            learnHref={(href) => (surface === "app" || user ? appCatalogPath(href) : href)}
          />
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">Sign in to see sample progress for this test.</p>
        )}
      </div>
    </div>
  );
}
