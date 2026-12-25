import { useState } from "react";
import { toast } from "sonner";

import { CameraPreview } from "@/components/common/CameraPreview";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useActivity } from "@/lib/activity";
import { HIRING_PASS_PERCENT, interviewSlots, type InterviewPrompt } from "@/lib/hiring-data";
import { confirmedBooking } from "@/lib/hiring-progress";
import { useSession } from "@/lib/session";

export function InterviewDesk({
  title,
  bookingId,
  resultId,
  prompts,
  minutes,
  lockedReason,
  onDone,
  hideTitle = false,
}: {
  title: string;
  bookingId: string;
  resultId: string;
  prompts: InterviewPrompt[];
  minutes: number;
  lockedReason: string;
  onDone: () => void;
  hideTitle?: boolean;
}) {
  const Heading = hideTitle ? "h2" : "h1";
  const { user } = useSession();
  const { state, book, addResult } = useActivity();
  const booking = confirmedBooking(state.bookings, bookingId);
  const [slot, setSlot] = useState<string>(interviewSlots[0]);
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  if (!user) {
    return <p className="text-sm text-muted-foreground">Sign in to schedule this sample mock interview.</p>;
  }

  if (lockedReason) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        {hideTitle ? null : <h1 className="font-display text-2xl font-extrabold text-navy">{title}</h1>}
        <p className={`${hideTitle ? "" : "mt-3 "}text-sm text-navy`}>{lockedReason}</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <Heading className="font-display text-2xl font-extrabold text-navy">Schedule {title}</Heading>
        <p className="mt-2 text-sm text-muted-foreground">
          Schedule this sample mock interview before you start. Duration {minutes} minutes.
        </p>
        <label className="mt-4 block text-sm text-navy">
          Slot
          <select
            className="mt-1 h-10 w-full rounded-md border border-input bg-card px-3"
            value={slot}
            onChange={(event) => setSlot(event.target.value)}
          >
            {interviewSlots.map((entry) => (
              <option key={entry}>{entry}</option>
            ))}
          </select>
        </label>
        <Button
          type="button"
          className="mt-4 rounded-full"
          onClick={() => {
            book(bookingId, title, slot);
            toast.success("Sample mock interview scheduled. You can start after the slot is saved.");
          }}
        >
          Schedule interview
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      {hideTitle ? null : <h1 className="font-display text-2xl font-extrabold text-navy">{title}</h1>}
      {started ? (
        <p className={`${hideTitle ? "" : "mt-2 "}text-sm text-muted-foreground`}>
          Answer each sample question in your own words. A complete answer is at least 40 characters. Clear this
          round with {HIRING_PASS_PERCENT}% or more. Keep the camera on while you answer.
        </p>
      ) : (
        <p className={`${hideTitle ? "" : "mt-2 "}text-sm text-muted-foreground`}>
          Scheduled for {booking.slot}. Start is available after this sample slot is saved. The camera turns on for
          this mock interview.
        </p>
      )}
      <div className="mt-4 max-w-sm">
        <CameraPreview />
      </div>
      {started ? (
        <>
          <div className="mt-4 space-y-4">
            {prompts.map((prompt, index) => (
              <label key={prompt.id} className="block text-sm text-navy">
                Question {index + 1}. {prompt.prompt}
                <Textarea
                  className="mt-2"
                  value={answers[prompt.id] ?? ""}
                  onChange={(event) =>
                    setAnswers((current) => ({ ...current, [prompt.id]: event.target.value }))
                  }
                />
              </label>
            ))}
          </div>
          <Button
            type="button"
            className="mt-4 rounded-full"
            onClick={() => {
              const score = prompts.filter((prompt) => (answers[prompt.id] ?? "").trim().length >= 40).length;
              addResult({
                testId: resultId,
                title,
                score,
                total: prompts.length,
                difficulty: "Beginner",
              });
              toast.success("Sample interview report saved.");
              onDone();
            }}
          >
            Submit interview
          </Button>
        </>
      ) : (
        <Button type="button" className="mt-4 rounded-full" onClick={() => setStarted(true)}>
          Start interview
        </Button>
      )}
    </div>
  );
}
