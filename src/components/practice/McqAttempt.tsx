import { BrandLogo } from "@/components/common/BrandLogo";
import { CameraPreview } from "@/components/common/CameraPreview";
import { Button } from "@/components/ui/button";
import type { ChoiceQuestion } from "@/lib/questions";
import { formatClock } from "@/lib/mcq-data";

export function McqAttempt({
  title,
  email,
  questions,
  index,
  answers,
  locked,
  revisit,
  choice,
  left,
  onIndex,
  onChoice,
  onRevisit,
  onPrevious,
  onNext,
  onSubmit,
  onFinish,
  onGuidelines,
}: {
  title: string;
  email: string;
  questions: ChoiceQuestion[];
  index: number;
  answers: Record<string, number>;
  locked: string[];
  revisit: string[];
  choice: number | null;
  left: number;
  onIndex: (index: number) => void;
  onChoice: (choice: number) => void;
  onRevisit: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  onFinish: () => void;
  onGuidelines: () => void;
}) {
  const question = questions[index];
  if (!question) return null;
  const submitted = locked.includes(question.id);
  const selected = submitted ? answers[question.id] : choice;

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <BrandLogo className="h-8 w-auto" />
          <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{title}</p>
          <div className="flex max-w-full flex-wrap items-center gap-1">
            {questions.map((entry, questionIndex) => {
              const current = questionIndex === index;
              const answered = locked.includes(entry.id);
              const marked = revisit.includes(entry.id);
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={`size-11 rounded-md text-sm ${
                    current
                      ? "bg-navy text-navy-foreground"
                      : answered
                        ? "bg-primary-soft text-primary"
                        : marked
                          ? "border border-primary text-primary"
                          : "bg-muted text-navy"
                  }`}
                  onClick={() => onIndex(questionIndex)}
                >
                  {questionIndex + 1}
                </button>
              );
            })}
          </div>
          <button type="button" className="min-h-11 text-sm font-semibold text-navy" onClick={onGuidelines}>
            Guidelines
          </button>
          <p className="rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">
            Section time Left: {formatClock(left)}
          </p>
        </div>
      </header>

      <div className="grid min-h-[calc(100dvh-8.5rem)] lg:grid-cols-2">
        <section className="border-b border-border p-5 lg:border-r lg:border-b-0">
          <p className="text-xs text-muted-foreground">{email}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-xl font-bold text-navy">Question {index + 1}.</h1>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={revisit.includes(question.id)} onChange={onRevisit} />
              Re-visit
            </label>
            <p className="ml-auto text-sm font-semibold text-navy">Marks : 1.00</p>
          </div>
          <p className="mt-4 text-base leading-7 text-foreground">{question.prompt}</p>
          <div className="mt-6 max-w-xs">
            <CameraPreview compact />
          </div>
        </section>
        <section className="p-5">
          <h2 className="font-display text-xl font-bold text-navy">Answer</h2>
          <div className="mt-4 grid gap-3">
            {question.options.map((option, optionIndex) => (
              <label
                key={option}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 ${
                  selected === optionIndex ? "border-primary bg-primary-soft" : "border-border bg-card"
                } ${submitted ? "cursor-not-allowed opacity-80" : ""}`}
              >
                <input
                  type="radio"
                  className="mt-1"
                  name={question.id}
                  disabled={submitted}
                  checked={selected === optionIndex}
                  onChange={() => onChoice(optionIndex)}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </section>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button type="button" variant="destructive" onClick={onFinish}>
          Finish
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={index === 0} onClick={onPrevious}>
            Previous
          </Button>
          <Button type="button" variant="outline" disabled={index === questions.length - 1} onClick={onNext}>
            Next
          </Button>
          <Button type="button" disabled={submitted || selected == null} onClick={onSubmit}>
            Submit →
          </Button>
        </div>
      </footer>
    </div>
  );
}

export function McqResult({
  title,
  score,
  total,
  onRetake,
  onExit,
}: {
  title: string;
  score: number;
  total: number;
  onRetake: () => void;
  onExit: () => void;
}) {
  const accuracy = Math.round((score / Math.max(total, 1)) * 100);
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-soft">
        <p className="text-sm text-muted-foreground">{title}</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-navy">Assessment complete</h1>
        <p className="mt-3 text-navy">
          Score {score} / {total}. Accuracy {accuracy}%. Sample practice result.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="button" onClick={onRetake}>
            Retake
          </Button>
          <Button type="button" variant="outline" onClick={onExit}>
            Back to practice
          </Button>
        </div>
      </div>
    </div>
  );
}

export function GuidelinesOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4">
      <div className="max-h-[80dvh] w-full max-w-lg overflow-auto rounded-2xl bg-card p-5 shadow-lift">
        <h2 className="font-display text-xl font-bold text-navy">Guidelines</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Submit one question at a time. Submitted answers stay locked. The timer continues until you finish.
        </p>
        <Button type="button" className="mt-4" onClick={onClose}>
          Back to question
        </Button>
      </div>
    </div>
  );
}
