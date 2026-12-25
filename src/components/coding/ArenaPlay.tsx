import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { CodeCompiler } from "@/components/coding/CodeCompiler";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { readLms, writeLms, type ArenaTest } from "@/lib/lms-store";
import { useSession } from "@/lib/session";

export function ArenaPlay({ onDone }: { onDone: () => void }) {
  const { user } = useSession();
  const [lms, setLms] = useState(readLms);
  const [active, setActive] = useState<ArenaTest | null>(null);
  const [passKey, setPassKey] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [warns, setWarns] = useState(0);
  const [cameraNote, setCameraNote] = useState<string | null>(null);
  const submitted = new Set(lms.arenaResults.filter((entry) => entry.userId === user?.id).map((entry) => entry.testId));
  const openTests = lms.arenas.filter((entry) => !submitted.has(entry.id));

  const finish = useCallback(
    (test: ArenaTest, disqualified: boolean, problemsSolved: number, startedAt: number) => {
      if (!user) return;
      const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
      const next = readLms();
      next.arenaResults.push({
        id: crypto.randomUUID(),
        testId: test.id,
        userId: user.id,
        studentName: user.name,
        email: user.email,
        score: disqualified ? 0 : Math.round((problemsSolved / Math.max(test.problems.length, 1)) * 100),
        problemsSolved: disqualified ? 0 : problemsSolved,
        timeTaken: disqualified ? "Disqualified" : `${elapsed} mins`,
        submittedAt: new Date().toISOString(),
      });
      writeLms(next);
      setLms(readLms());
      setActive(null);
      onDone();
      toast.success(disqualified ? "Submitted as disqualified." : "Challenge submitted.");
    },
    [onDone, user],
  );

  const [startedAt, setStartedAt] = useState(0);
  const [solved, setSolved] = useState(0);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          finish(active, warns > 2, solved, startedAt);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    const onHide = () => {
      if (document.hidden || !document.fullscreenElement) {
        setWarns((current) => {
          const next = current + 1;
          localStorage.setItem(`warns_${active.id}`, String(next));
          return next;
        });
      }
    };
    document.addEventListener("visibilitychange", onHide);
    document.addEventListener("fullscreenchange", onHide);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
      document.removeEventListener("fullscreenchange", onHide);
    };
  }, [active, finish, solved, startedAt, warns]);

  useEffect(() => {
    if (active && warns > 2) finish(active, true, 0, startedAt);
  }, [active, finish, startedAt, warns]);

  if (!user) return null;

  if (active) {
    return (
      <div className="space-y-3">
        <p className="text-sm font-semibold text-navy">
          {active.title} · {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")} · warnings {warns}
        </p>
        {warns > 0 ? (
          <p className="rounded-xl border border-border bg-card p-3 text-sm">
            Stay in fullscreen with this tab visible. More than 2 warnings submits the test.
          </p>
        ) : null}
        {cameraNote ? <p className="text-sm text-muted-foreground">{cameraNote}</p> : null}
        {active.problems.map((problem) => (
          <section key={problem.id} className="rounded-2xl border border-border bg-card p-4">
            <CodeCompiler
              hideHidden
              onAccepted={() => setSolved((current) => current + 1)}
              problems={[
                {
                  title: problem.title,
                  description: problem.description,
                  difficulty: problem.difficulty,
                  testCases: problem.testCases,
                },
              ]}
            />
          </section>
        ))}
        <Button
          type="button"
          onClick={() => finish(active, warns > 2, solved, startedAt)}
        >
          Submit challenge
        </Button>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {openTests.length === 0 ? <p className="text-sm text-muted-foreground">No open challenges right now.</p> : null}
      {openTests.map((test) => (
        <li key={test.id} className="rounded-2xl border border-border bg-card p-4">
          <p className="font-semibold text-navy">{test.title}</p>
          <p className="text-sm text-muted-foreground">{test.timeLimit} minutes · {test.problems.length} problems</p>
          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (passKey.trim() !== test.passKey) {
                toast.error("Invalid Key");
                return;
              }
              void document.documentElement.requestFullscreen().catch(() => undefined);
              void navigator.mediaDevices
                .getUserMedia({ video: true })
                .then((stream) => {
                  stream.getTracks().forEach((track) => track.stop());
                  setCameraNote("Camera check complete. Keep your face visible during the test.");
                })
                .catch(() => setCameraNote("Camera permission is required for this challenge."));
              setWarns(0);
              setSolved(0);
              setStartedAt(Date.now());
              setSeconds(test.timeLimit * 60);
              setActive(test);
            }}
          >
            <Input value={passKey} onChange={(event) => setPassKey(event.target.value)} placeholder="Pass key" />
            <Button type="submit">Start</Button>
          </form>
        </li>
      ))}
    </ul>
  );
}
