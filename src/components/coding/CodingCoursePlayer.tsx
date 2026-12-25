import { useMemo, useState } from "react";
import { toast } from "sonner";

import { CodeEditor } from "@/components/coding/CodeEditor";
import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { runCode } from "@/lib/code-runner";
import { monacoLanguage, starterFor } from "@/lib/code-templates";
import { CertificateClaim } from "@/components/learn/CertificateClaim";
import { publicTestCases, readLms, writeLms, type CodingChallenge, type CodingLanguage } from "@/lib/lms-store";
import { useSession } from "@/lib/session";

const stages = ["Easy", "Medium", "Hard"] as const;

export function CodingCoursePlayer({
  courseId,
  slug,
  title,
  language,
}: {
  courseId: string;
  slug: string;
  title: string;
  language: CodingLanguage;
}) {
  const { user } = useSession();
  const [lms, setLms] = useState(readLms);
  const challenges = lms.challenges.filter((entry) => entry.courseId === courseId);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = challenges.find((entry) => entry.id === activeId) ?? null;

  const solvedIds = useMemo(() => {
    if (!user) return [];
    return lms.solves.filter((entry) => entry.userId === user.id).map((entry) => entry.challengeId);
  }, [lms.solves, user]);

  const stageOpen = (stage: (typeof stages)[number]) => {
    if (stage === "Easy") return true;
    const previous = stage === "Medium" ? "Easy" : "Medium";
    const required = challenges.filter((entry) => entry.difficulty === previous);
    return required.length > 0 && required.every((entry) => solvedIds.includes(entry.id));
  };

  if (active) {
    return (
      <ChallengeScreen
        challenge={active}
        language={language}
        solved={solvedIds.includes(active.id)}
        onBack={() => setActiveId(null)}
        onSolved={(code) => {
          if (!user) return;
          const next = readLms();
          if (!next.solves.some((entry) => entry.userId === user.id && entry.challengeId === active.id)) {
            next.solves.push({
              userId: user.id,
              challengeId: active.id,
              code,
              solvedAt: new Date().toISOString(),
            });
            writeLms(next);
          }
          setLms(readLms());
          toast.success("Problem solved");
        }}
      />
    );
  }

  return (
    <div className="container-page py-4">
      <AppLink href={`/dashboard/catalog/learn/courses/${slug}`} className="text-sm text-primary">
        Back
      </AppLink>
      <h1 className="mt-2 font-display text-2xl font-bold text-navy">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">Language locked to {language}.</p>
      <div className="mt-3">
        <CertificateClaim
          courseId={courseId}
          title={title}
          eligible={challenges.length > 0 && challenges.every((entry) => solvedIds.includes(entry.id))}
        />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {stages.map((stage) => {
          const open = stageOpen(stage);
          const items = challenges.filter((entry) => entry.difficulty === stage);
          return (
            <section key={stage} className="rounded-2xl border border-border bg-card p-4">
              <h2 className="font-semibold text-navy">{stage}</h2>
              {!open ? <p className="mt-2 text-sm text-muted-foreground">Locked until the previous stage is complete.</p> : null}
              {open && items.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No problems in this stage yet.</p>
              ) : null}
              <ul className="mt-3 space-y-2">
                {items.map((entry) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      disabled={!open}
                      className="flex min-h-11 w-full items-center justify-between rounded-lg px-2 text-left text-sm hover:bg-accent disabled:opacity-50"
                      onClick={() => setActiveId(entry.id)}
                    >
                      <span>{entry.title}</span>
                      <span>{solvedIds.includes(entry.id) ? "Solved" : "Open"}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function ChallengeScreen({
  challenge,
  language,
  solved,
  onBack,
  onSolved,
}: {
  challenge: CodingChallenge;
  language: CodingLanguage;
  solved: boolean;
  onBack: () => void;
  onSolved: (code: string) => void;
}) {
  const [code, setCode] = useState(starterFor(language));
  const [output, setOutput] = useState("");
  const [runPassed, setRunPassed] = useState(false);
  const [pending, setPending] = useState(false);
  const visible = publicTestCases(challenge.testCases);

  const execute = (submit: boolean) => {
    setPending(true);
    const cases = submit ? challenge.testCases : visible;
    void runCode(language, code, cases).then(
      (report) => {
        setPending(false);
        const passed = report.stats.passed === report.stats.total && report.stats.total > 0;
        setOutput(`${passed ? "Accepted" : "Wrong Answer"}\n${report.results.map((entry) => `${entry.status}: ${entry.actual}`).join("\n")}`);
        if (!submit) setRunPassed(passed);
        if (submit && passed) onSolved(code);
      },
      (error: unknown) => {
        setPending(false);
        setRunPassed(false);
        setOutput(error instanceof Error ? error.message : "Runtime error");
      },
    );
  };

  return (
    <div className="container-page grid gap-4 py-4 lg:grid-cols-2">
      <div>
        <button type="button" className="text-sm text-primary" onClick={onBack}>
          Back
        </button>
        <p className="mt-2 text-xs font-semibold uppercase text-primary">{language}</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">{challenge.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{challenge.description}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {visible.map((entry, index) => (
            <li key={`${entry.input}-${index}`} className="rounded-xl border border-border p-3">
              Input: {entry.input} · Output: {entry.output}
            </li>
          ))}
        </ul>
        {solved ? <p className="mt-3 text-sm font-semibold text-navy">Solved</p> : null}
      </div>
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">Use return, do not use input().</p>
        <CodeEditor
          language={monacoLanguage(language)}
          value={code}
          onChange={(next) => {
            setCode(next);
            setRunPassed(false);
          }}
        />
        <pre className="min-h-20 rounded-xl bg-navy p-3 text-xs text-navy-foreground">{output || "Output"}</pre>
        <div className="flex gap-2">
          <Button type="button" variant="outline" disabled={pending} onClick={() => execute(false)}>
            Run Code
          </Button>
          <Button type="button" disabled={pending || !runPassed} onClick={() => execute(true)}>
            Submit
          </Button>
        </div>
      </div>
    </div>
  );
}
