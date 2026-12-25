import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { LimitDialog } from "@/components/app/LimitDialog";
import { ChecksStep, ComfortStep, GuidelinesStep } from "@/components/practice/McqLobby";
import { GuidelinesOverlay, McqAttempt, McqResult } from "@/components/practice/McqAttempt";
import { useActivity } from "@/lib/activity";
import { getItem } from "@/lib/catalog-index";
import { useCatalog } from "@/lib/catalog-context";
import {
  listingKindFromMcq,
  listingPath,
  minutesFor,
  questionsForLevel,
  type ComfortLevel,
  type McqKind,
} from "@/lib/mcq-data";
import type { ChoiceQuestion } from "@/lib/questions";
import { usePushPath } from "@/lib/nav";
import { hasPaidPlan } from "@/lib/plans";
import { useSession } from "@/lib/session";

type Step = "level" | "guidelines" | "checks" | "attempt" | "result";

export function McqAssessment({
  kind,
  slug,
  title,
  resultId,
  exitTo,
  bank: bankOverride,
  minutes: minutesOverride,
}: {
  kind: McqKind;
  slug: string;
  title: string;
  resultId?: string;
  exitTo?: string;
  bank?: ChoiceQuestion[];
  minutes?: number;
}) {
  const { user } = useSession();
  const { content, ready } = useCatalog();
  const { consume, addResult } = useActivity();
  const pushPath = usePushPath();
  const [step, setStep] = useState<Step>("level");
  const [level, setLevel] = useState<ComfortLevel>("beginner");
  const [phoneReady, setPhoneReady] = useState(false);
  const [fullscreenReady, setFullscreenReady] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [allowWithoutFullscreen, setAllowWithoutFullscreen] = useState(false);
  const [allowWithoutCamera, setAllowWithoutCamera] = useState(false);
  const [cameraNote, setCameraNote] = useState("");
  const [attemptStarted, setAttemptStarted] = useState(false);
  const [fullscreenNote, setFullscreenNote] = useState("");
  const [limitOpen, setLimitOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [locked, setLocked] = useState<string[]>([]);
  const [revisit, setRevisit] = useState<string[]>([]);
  const [left, setLeft] = useState(0);
  const [score, setScore] = useState(0);
  const [showGuidelines, setShowGuidelines] = useState(false);

  const bank = useMemo(() => {
    if (bankOverride) return bankOverride;
    if (kind === "test") return content.tests[slug]?.questions ?? [];
    return content.skills[slug] ?? [];
  }, [bankOverride, content.skills, content.tests, kind, slug]);

  const questions = useMemo(
    () => (kind === "skill" ? questionsForLevel(bank, level) : bank),
    [bank, kind, level],
  );
  const minutes = minutesOverride ?? minutesFor(kind, content.tests[slug]?.minutes, questions.length);
  const marks = questions.length;
  const question = questions[index];

  const finishAttempt = useCallback(() => {
    const nextScore = questions.filter((entry) => answers[entry.id] === entry.answer).length;
    setScore(nextScore);
    const item = getItem(listingKindFromMcq(kind), slug);
    addResult({
      testId: resultId ?? item?.id ?? `${kind}:${slug}`,
      title,
      score: nextScore,
      total: questions.length,
      difficulty: level.charAt(0).toUpperCase() + level.slice(1),
    });
    setStep("result");
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
  }, [addResult, answers, kind, level, questions, resultId, slug, title]);

  useEffect(() => {
    const sync = () => setFullscreenReady(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  useEffect(() => {
    if (step !== "attempt") return;
    const timer = window.setInterval(() => {
      setLeft((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step === "attempt" && attemptStarted && left === 0) finishAttempt();
  }, [attemptStarted, finishAttempt, left, step]);

  useEffect(() => {
    if (step !== "attempt" || allowWithoutFullscreen) return;
    if (!document.fullscreenElement) {
      setFullscreenNote("Full screen was closed. Return to full screen to continue.");
      setStep("checks");
    }
  }, [allowWithoutFullscreen, fullscreenReady, step]);

  const goListing = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    pushPath(exitTo ?? listingPath(kind, Boolean(user)));
  };

  const startAttempt = () => {
    if (attemptStarted) {
      setStep("attempt");
      return;
    }
    const limitKey =
      kind === "skill" ? "skillPracticePerDay" : kind === "hiring" ? "hiringTracksPerMonth" : "mockTestsPerMonth";
    if (!consume(limitKey, slug)) {
      setLimitOpen(true);
      return;
    }
    setIndex(0);
    setChoice(null);
    setAnswers({});
    setLocked([]);
    setRevisit([]);
    setLeft(minutes * 60);
    setAttemptStarted(true);
    setStep("attempt");
  };

  const forceFullscreen = () => {
    void document.documentElement
      .requestFullscreen()
      .then(() => {
        setAllowWithoutFullscreen(false);
        setFullscreenReady(true);
        setFullscreenNote("");
      })
      .catch(() => {
        setAllowWithoutFullscreen(true);
        setFullscreenReady(true);
        setFullscreenNote("This browser blocked full screen. You can continue the sample assessment.");
      });
  };

  if (!ready) {
    return <p className="container-page py-8 text-sm text-muted-foreground">Loading assessment…</p>;
  }

  if (bank.length === 0) {
    return <p className="container-page py-8">No sample questions for this assessment yet.</p>;
  }

  if (step === "level") {
    return (
      <ComfortStep
        title={title}
        level={level}
        isPro={hasPaidPlan(user?.plan)}
        onLevel={setLevel}
        onBack={goListing}
        onNext={() => setStep("guidelines")}
      />
    );
  }

  if (step === "guidelines") {
    return (
      <GuidelinesStep
        title={title}
        learnerName={user?.name ?? "Learner"}
        questions={questions.length}
        minutes={minutes}
        marks={marks}
        onBack={() => setStep("level")}
        onStart={() => setStep("checks")}
      />
    );
  }

  if (step === "checks") {
    return (
      <>
        <ChecksStep
          title={title}
          phoneReady={phoneReady}
          fullscreenReady={fullscreenReady}
          fullscreenNote={fullscreenNote}
          cameraReady={cameraReady}
          cameraNote={cameraNote}
          allowWithoutCamera={allowWithoutCamera}
          onPhoneReady={setPhoneReady}
          onForceFullscreen={forceFullscreen}
          onCameraReady={(ready) => {
            setCameraReady(ready);
            if (ready) {
              setAllowWithoutCamera(false);
              setCameraNote("");
              return;
            }
            setAllowWithoutCamera(true);
            setCameraNote("This browser blocked the camera. You can continue the sample assessment.");
          }}
          onBack={() => setStep("guidelines")}
          onStart={startAttempt}
        />
        <LimitDialog open={limitOpen} onOpenChange={setLimitOpen} />
      </>
    );
  }

  if (step === "result") {
    return (
      <McqResult
        title={title}
        score={score}
        total={questions.length}
        onRetake={() => {
          setStep("level");
          setPhoneReady(false);
          setFullscreenReady(false);
          setCameraReady(false);
          setAllowWithoutFullscreen(false);
          setAllowWithoutCamera(false);
          setAttemptStarted(false);
          setFullscreenNote("");
          setCameraNote("");
        }}
        onExit={goListing}
      />
    );
  }

  if (!question) return null;

  return (
    <>
      <McqAttempt
        title={title}
        email={user?.email ?? "student"}
        questions={questions}
        index={index}
        answers={answers}
        locked={locked}
        revisit={revisit}
        choice={choice}
        left={left}
        onIndex={(next) => {
          setIndex(next);
          setChoice(null);
        }}
        onChoice={setChoice}
        onRevisit={() =>
          setRevisit((current) =>
            current.includes(question.id)
              ? current.filter((id) => id !== question.id)
              : [...current, question.id],
          )
        }
        onPrevious={() => {
          setIndex((current) => Math.max(0, current - 1));
          setChoice(null);
        }}
        onNext={() => {
          setIndex((current) => Math.min(questions.length - 1, current + 1));
          setChoice(null);
        }}
        onSubmit={() => {
          if (choice == null) {
            toast.error("Choose an answer first.");
            return;
          }
          setAnswers((current) => ({ ...current, [question.id]: choice }));
          setLocked((current) => (current.includes(question.id) ? current : [...current, question.id]));
          setChoice(null);
          setIndex((current) => Math.min(questions.length - 1, current + 1));
        }}
        onFinish={finishAttempt}
        onGuidelines={() => setShowGuidelines(true)}
      />
      {showGuidelines ? <GuidelinesOverlay onClose={() => setShowGuidelines(false)} /> : null}
    </>
  );
}
