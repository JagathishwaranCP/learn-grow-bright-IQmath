import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/app/EmptyState";
import { InterviewDesk } from "@/components/practice/InterviewDesk";
import { PracticeProgress } from "@/components/practice/PracticeProgress";
import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { useActivity } from "@/lib/activity";
import { appCatalogPath, type Surface } from "@/lib/app-path";
import { loginPath } from "@/lib/auth-path";
import { getItem } from "@/lib/catalog-index";
import { hasPlusPlan } from "@/lib/plans";
import { interviewBookingId, standaloneInterviews } from "@/lib/hiring-data";
import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

export function InterviewPracticePage({
  slug,
  surface = "public",
}: {
  slug: string;
  surface?: Surface;
}) {
  const item = getItem("mock-interview", slug);
  const interview = standaloneInterviews[slug];
  const { user } = useSession();
  const { state, enroll } = useActivity();
  const pushPath = usePushPath();

  if (!item || !interview) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Interview not found" note="This sample interview is not in the catalog." />
      </div>
    );
  }

  const resultId = interviewBookingId("standalone", slug);
  const paidLocked = item.priceInr > 0 && !hasPlusPlan(user?.plan) && !state.enrolled.includes(item.id);

  const unlock = () => {
    if (!user) {
      pushPath(loginPath(appCatalogPath(`/practice/interviews/${slug}`)));
      return;
    }
    enroll(item.id, item.title);
    toast.success("Sample checkout complete. Razorpay keys are not connected yet.");
  };

  return (
    <div className="bg-background pb-8">
      <div className="container-page py-4">
        <div className="flex items-center gap-2">
          <AppLink
            href={surface === "app" ? "/dashboard/catalog/practice/interviews" : "/practice/interviews"}
            className="rounded-full p-2 hover:bg-accent"
            aria-label="Back to mock interviews"
          >
            <ArrowLeft className="size-5" />
          </AppLink>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">{item.title}</h1>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Schedule this sample mock interview first. After the slot is saved you can start the interview.
        </p>
        <div className="mt-6">
          {surface === "public" && user ? (
            <p className="text-sm text-navy">
              Open this interview in the workspace to schedule and start it.{" "}
              <AppLink
                href={appCatalogPath(`/practice/interviews/${slug}`)}
                className="font-semibold text-primary"
              >
                Open in workspace
              </AppLink>
            </p>
          ) : paidLocked ? (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <p className="text-sm text-navy">
                This sample interview is ₹{item.priceInr}. Unlock it, then schedule a slot before you start.
              </p>
              <Button type="button" className="mt-4 rounded-full" onClick={unlock}>
                {user ? "Unlock and continue" : "Sign in to book"}
              </Button>
            </div>
          ) : (
            <InterviewDesk
              title={interview.title}
              bookingId={resultId}
              resultId={resultId}
              prompts={interview.prompts}
              minutes={interview.minutes}
              lockedReason=""
              hideTitle
              onDone={() => undefined}
            />
          )}
        </div>
        {user ? (
          <PracticeProgress
            testResults={[]}
            interviewResults={state.results.filter((result) => result.testId === resultId)}
            skills={[{ title: "Resume Builder", href: "/resources/resume" }]}
            learnHref={(href) => appCatalogPath(href)}
            defaultTab="interviews"
          />
        ) : null}
      </div>
    </div>
  );
}
