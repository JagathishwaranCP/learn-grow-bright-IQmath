import {
  ArrowLeft,
  Briefcase,
  Building2,
  MessageSquare,
  Monitor,
  Puzzle,
  UserRound,
} from "lucide-react";

import { EmptyState } from "@/components/app/EmptyState";
import { PracticeProgress } from "@/components/practice/PracticeProgress";
import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { useActivity } from "@/lib/activity";
import { appCatalogPath, type Surface } from "@/lib/app-path";
import { loginPath } from "@/lib/auth-path";
import { HIRING_PASS_PERCENT, hiringResultId, hiringTrack } from "@/lib/hiring-data";
import { hiringRoundQuestions } from "@/lib/hiring-questions";
import {
  nextOpenRound,
  previousRoundsCleared,
  resultsFor,
  roundCleared,
} from "@/lib/hiring-progress";
import { toast } from "sonner";

import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

const roundIcons = [Puzzle, Monitor, Puzzle, MessageSquare, UserRound] as const;

export function HiringTrackPage({
  slug,
  surface = "public",
}: {
  slug: string;
  surface?: Surface;
}) {
  const track = hiringTrack(slug);
  const { user } = useSession();
  const { state } = useActivity();
  const pushPath = usePushPath();
  const workspace = (path: string) => (surface === "app" || user ? appCatalogPath(path) : path);

  if (!track) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Hiring track not found" note="This sample role is not in the catalog." />
      </div>
    );
  }

  const tests = track.rounds.filter((round) => round.kind === "test");
  const interviews = track.rounds.filter((round) => round.kind === "interview");
  const testResults = tests.flatMap((round) => resultsFor(state.results, hiringResultId(slug, round.id)));
  const interviewResults = interviews.flatMap((round) =>
    resultsFor(state.results, hiringResultId(slug, round.id)),
  );
  const firstInterview = interviews[0];
  const interviewOpen =
    !user || surface !== "app" || !firstInterview
      ? true
      : previousRoundsCleared(state.results, slug, firstInterview.id);

  const openRound = (roundId: string, kind: "test" | "interview") => {
    const path =
      kind === "test"
        ? `/practice/hiring/${slug}/tests/${roundId}`
        : `/practice/hiring/${slug}/interviews/${roundId}`;
    if (!user) {
      pushPath(loginPath(path));
      return;
    }
    if (surface === "public") {
      pushPath(appCatalogPath(`/practice/hiring/${slug}`));
      return;
    }
    if (!previousRoundsCleared(state.results, slug, roundId)) {
      toast.error("Clear the previous rounds before this step.");
      return;
    }
    pushPath(path);
  };

  const takeMockTest = () => {
    const round = nextOpenRound(state.results, slug, "test") ?? tests[0];
    if (round) openRound(round.id, "test");
  };

  const takeMockInterview = () => {
    const round = nextOpenRound(state.results, slug, "interview") ?? interviews[0];
    if (round) openRound(round.id, "interview");
  };

  const practiceLabel = (readyLabel: string, signedOutLabel: string) => {
    if (!user) return signedOutLabel;
    if (surface === "public") return "Open in workspace";
    return readyLabel;
  };

  return (
    <div className="bg-background pb-8">
      <div className="container-page py-4">
        <div className="flex items-center gap-2">
          <AppLink
            href={surface === "app" ? "/dashboard/catalog/practice/hiring" : "/practice/hiring"}
            className="rounded-full p-2 hover:bg-accent"
            aria-label="Back to hiring practice"
          >
            <ArrowLeft className="size-5" />
          </AppLink>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">{track.title}</h1>
        </div>

        <section className="mt-6">
          <h2 className="font-display text-xl font-bold text-navy">Top companies that hire for this role</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {track.employers.map((employer) => (
              <span
                key={employer}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-navy"
              >
                <Building2 className="size-4 text-primary" aria-hidden="true" />
                {employer}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Sample employer types only. No company logos are used.</p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-navy">Typical Hiring Process</h2>
          <div className="mt-3 rounded-2xl border border-primary/40 bg-card px-4 py-6 shadow-soft sm:overflow-x-auto">
            <ol className="relative flex flex-col gap-4 sm:min-w-[40rem] sm:flex-row sm:items-start sm:justify-between sm:gap-2">
              <span className="absolute top-5 right-10 left-10 hidden h-px bg-primary/40 sm:block" aria-hidden="true" />
              {track.rounds.map((round, index) => {
                const cleared = roundCleared(state.results, slug, round.id);
                const Icon = roundIcons[index] ?? Monitor;
                return (
                  <li key={round.id} className="relative z-10 flex items-center gap-3 text-left sm:w-36 sm:flex-1 sm:flex-col sm:items-center sm:text-center">
                    <span
                      className={`flex size-10 items-center justify-center rounded-full ${
                        cleared ? "bg-brand-green text-navy" : "bg-primary text-primary-foreground"
                      }`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-semibold leading-5 text-navy sm:mt-3 sm:text-xs">{round.title}</p>
                  </li>
                );
              })}
            </ol>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Sample pass mark to clear a round: {HIRING_PASS_PERCENT}%. Interviews unlock after earlier rounds are cleared.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-navy">Practice for {track.title}</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <article className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-soft">
              <h3 className="font-display text-lg font-bold text-primary">Technical Tests</h3>
              <p className="mt-1 text-sm text-muted-foreground">Timed questions in the same format as your assessment.</p>
              <ul className="mt-4 space-y-3">
                {tests.map((round) => {
                  const locked = Boolean(
                    user && surface === "app" && !previousRoundsCleared(state.results, slug, round.id),
                  );
                  return (
                    <li key={round.id}>
                      <button
                        type="button"
                        className="flex w-full items-start gap-3 rounded-xl p-2 text-left hover:bg-accent disabled:opacity-60"
                        disabled={locked}
                        onClick={() => openRound(round.id, "test")}
                      >
                        <span className="mt-0.5 flex size-8 items-center justify-center rounded-full bg-primary-soft text-primary">
                          <Monitor className="size-4" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block font-semibold text-navy">{round.title}</span>
                          <span className="text-sm text-muted-foreground">
                            {hiringRoundQuestions(slug, round.id).length} Questions · {round.minutes} mins
                            {roundCleared(state.results, slug, round.id) ? " · Cleared" : ""}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Button type="button" className="mt-auto w-full rounded-full" onClick={takeMockTest}>
                {practiceLabel("Take Mock Test", "Sign in to take mock test")}
                <span aria-hidden="true">↗</span>
              </Button>
            </article>

            <article className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-soft">
              <h3 className="font-display text-lg font-bold text-navy">Interview</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Schedule the mock after the previous rounds are cleared, then start the interview.
              </p>
              <ul className="mt-4 space-y-3">
                {interviews.map((round) => {
                  const locked = Boolean(
                    user && surface === "app" && !previousRoundsCleared(state.results, slug, round.id),
                  );
                  return (
                    <li key={round.id}>
                      <button
                        type="button"
                        className="flex w-full items-start gap-3 rounded-xl p-2 text-left hover:bg-accent disabled:opacity-60"
                        disabled={locked}
                        onClick={() => openRound(round.id, "interview")}
                      >
                        <span className="mt-0.5 flex size-8 items-center justify-center rounded-full bg-primary-soft text-navy">
                          {round.id === "hr-interview" ? (
                            <Briefcase className="size-4" aria-hidden="true" />
                          ) : (
                            <MessageSquare className="size-4" aria-hidden="true" />
                          )}
                        </span>
                        <span>
                          <span className="block font-semibold text-navy">{round.title}</span>
                          <span className="text-sm text-muted-foreground">
                            {round.minutes} mins
                            {locked ? " · Clear previous rounds first" : ""}
                            {roundCleared(state.results, slug, round.id) ? " · Cleared" : ""}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Button
                type="button"
                className="mt-auto w-full rounded-full bg-navy text-navy-foreground hover:bg-navy/90"
                disabled={Boolean(user && surface === "app" && !interviewOpen)}
                onClick={takeMockInterview}
              >
                {practiceLabel("Take Mock Interview", "Sign in to schedule interview")}
                <span aria-hidden="true">↗</span>
              </Button>
            </article>
          </div>
        </section>

        {user ? (
          <PracticeProgress
            testResults={testResults}
            interviewResults={interviewResults}
            skills={track.skills}
            learnHref={(href) => workspace(href)}
          />
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">Sign in to see sample progress for this role.</p>
        )}
      </div>
    </div>
  );
}
