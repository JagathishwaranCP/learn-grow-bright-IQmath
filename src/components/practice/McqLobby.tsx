import { Camera, CheckCircle2, Circle, Lock, Monitor } from "lucide-react";

import { BrandLogo } from "@/components/common/BrandLogo";
import { CameraPreview } from "@/components/common/CameraPreview";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { comfortLevels, guidelineSections, type ComfortLevel } from "@/lib/mcq-data";

export function ComfortStep({
  title,
  level,
  isPro,
  onLevel,
  onBack,
  onNext,
}: {
  title: string;
  level: ComfortLevel;
  isPro: boolean;
  onLevel: (level: ComfortLevel) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="container-page flex items-center gap-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <BrandLogo className="h-8 w-auto" />
          <span className="text-sm text-muted-foreground">{title}</span>
        </div>
      </header>
      <div className="container-page flex flex-1 flex-col items-center justify-center py-10">
        <h1 className="text-center font-display text-2xl font-extrabold text-navy sm:text-4xl">
          How comfortable are you with this topic?
        </h1>
        <p className="mt-2 max-w-xl text-center text-sm text-muted-foreground">
          This helps us tailor the question difficulty and recommendations to match your level.
        </p>
        <div className="mt-8 grid w-full max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {comfortLevels.map((entry) => {
            const locked = entry.pro && !isPro;
            const selected = level === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                disabled={locked}
                onClick={() => onLevel(entry.id)}
                className={`relative rounded-2xl border bg-card p-4 text-left shadow-soft ${
                  selected ? "border-primary ring-2 ring-primary/30" : "border-border"
                } ${locked ? "opacity-60" : ""}`}
              >
                {entry.pro ? (
                  <span className="absolute top-2 right-2 rounded-full bg-navy px-2 py-0.5 text-[10px] font-semibold text-navy-foreground">
                    pro
                  </span>
                ) : null}
                <div className="relative">
                  <LevelBars />
                  {locked ? (
                    <Lock className="absolute top-1 right-0 size-5 text-primary" aria-hidden="true" />
                  ) : null}
                </div>
                <p className="mt-3 font-semibold text-navy">{entry.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{entry.blurb}</p>
                {locked ? <p className="mt-2 text-xs font-semibold text-primary">Available on Pro</p> : null}
              </button>
            );
          })}
        </div>
      </div>
      <footer className="border-t border-border bg-card">
        <div className="container-page flex items-center justify-between py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button type="button" variant="ghost" onClick={onBack}>
            Back
          </Button>
          <Button type="button" className="rounded-full px-8" onClick={onNext}>
            Next
          </Button>
        </div>
      </footer>
    </div>
  );
}

function LevelBars() {
  return (
    <div className="flex h-8 items-end gap-1" aria-hidden="true">
      <span className="h-2 w-2 rounded-sm bg-brand-green" />
      <span className="h-3 w-2 rounded-sm bg-brand-green" />
      <span className="h-5 w-2 rounded-sm bg-brand-green" />
      <span className="h-7 w-2 rounded-sm bg-primary" />
    </div>
  );
}

export function GuidelinesStep({
  title,
  learnerName,
  questions,
  minutes,
  marks,
  onBack,
  onStart,
}: {
  title: string;
  learnerName: string;
  questions: number;
  minutes: number;
  marks: number;
  onBack: () => void;
  onStart: () => void;
}) {
  return (
    <div className="min-h-dvh bg-primary-soft">
      <header className="border-b border-border bg-card">
        <div className="container-page flex items-center justify-between py-3">
          <BrandLogo className="h-8 w-auto" />
          <p className="text-sm font-semibold text-navy">Guidelines</p>
        </div>
      </header>
      <div className="container-page grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">Assessment</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy sm:text-4xl">{title}</h1>
          <p className="mt-3 text-lg text-navy">Good luck, {learnerName}!</p>
          <p className="mt-6 text-sm font-semibold text-muted-foreground">Overview</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Sections" value="1" />
            <Stat label="Questions" value={String(questions)} />
            <Stat label="Duration" value={`${minutes} mins`} />
            <Stat label="Marks" value={marks.toFixed(2)} />
          </div>
          <p className="mt-6 text-sm font-semibold text-navy">Section (1)</p>
          <div className="mt-2 rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="font-semibold text-navy">{title} MCQ</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {questions} sample questions · {minutes} minutes
            </p>
          </div>
          <Button type="button" variant="ghost" className="mt-6" onClick={onBack}>
            Back
          </Button>
        </section>
        <aside className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <Accordion type="single" collapsible defaultValue="instructions">
            {guidelineSections.map((section) => (
              <AccordionItem key={section.id} value={section.id}>
                <AccordionTrigger>{section.title}</AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc space-y-2 pl-4 text-sm text-muted-foreground">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Click Start to begin the assessment.</p>
            <Button type="button" className="rounded-full px-6" onClick={onStart}>
              Start
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 text-center shadow-soft">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-xl font-bold text-navy">{value}</p>
    </div>
  );
}

export function ChecksStep({
  title,
  phoneReady,
  fullscreenReady,
  fullscreenNote,
  cameraReady,
  cameraNote,
  allowWithoutCamera,
  onPhoneReady,
  onForceFullscreen,
  onCameraReady,
  onBack,
  onStart,
}: {
  title: string;
  phoneReady: boolean;
  fullscreenReady: boolean;
  fullscreenNote: string;
  cameraReady: boolean;
  cameraNote: string;
  allowWithoutCamera: boolean;
  onPhoneReady: (ready: boolean) => void;
  onForceFullscreen: () => void;
  onCameraReady: (ready: boolean) => void;
  onBack: () => void;
  onStart: () => void;
}) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card">
        <div className="container-page flex items-center justify-between gap-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo className="h-8 w-auto" />
            <span className="truncate text-sm text-muted-foreground">{title}</span>
          </div>
          <p className="text-sm text-muted-foreground">Round Information</p>
        </div>
      </header>
      <div className="container-page grid gap-6 py-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <aside>
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Checks</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li className={`flex items-center gap-2 ${phoneReady ? "font-semibold text-brand-green-ink" : "text-navy"}`}>
              {phoneReady ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <Circle className="size-4" aria-hidden="true" />}
              Disable Mobile Phone
            </li>
            <li
              className={`flex items-center gap-2 ${
                fullscreenReady ? "font-semibold text-brand-green-ink" : "font-semibold text-primary"
              }`}
            >
              {fullscreenReady ? (
                <CheckCircle2 className="size-4" aria-hidden="true" />
              ) : (
                <Monitor className="size-4" aria-hidden="true" />
              )}
              Full Screen
            </li>
            <li
              className={`flex items-center gap-2 ${
                cameraReady ? "font-semibold text-brand-green-ink" : "font-semibold text-primary"
              }`}
            >
              {cameraReady ? (
                <CheckCircle2 className="size-4" aria-hidden="true" />
              ) : (
                <Camera className="size-4" aria-hidden="true" />
              )}
              Camera
            </li>
          </ul>
        </aside>
        <section>
          <h1 className="font-display text-3xl font-extrabold text-navy">Full-Screen and Camera</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Keep this sample assessment in full screen and leave the camera on so your face stays visible.
          </p>
          <label className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
            <input
              type="checkbox"
              className="mt-1"
              checked={phoneReady}
              onChange={(event) => onPhoneReady(event.target.checked)}
            />
            <span className="text-sm text-navy">I will keep phones and extra devices away during this attempt.</span>
          </label>
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted px-4 py-3">
              <p className="text-sm text-muted-foreground">
                {fullscreenReady ? "Full screen mode is on." : "Full screen mode access..."}
              </p>
              <Button type="button" className="rounded-full" onClick={onForceFullscreen}>
                Force Full Screen
              </Button>
            </div>
            <div className="mt-6 flex flex-col items-center py-8 text-center">
              <Monitor className="size-10 text-primary" aria-hidden="true" />
              <p className="mt-3 text-sm text-navy">Allow full screen mode access to proceed</p>
              {fullscreenNote ? <p className="mt-2 text-sm text-muted-foreground">{fullscreenNote}</p> : null}
            </div>
          </div>
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">
              {cameraReady ? "Camera is on." : allowWithoutCamera ? "Camera is off." : "Allow camera access to proceed"}
            </p>
            <div className="mt-4 max-w-sm">
              <CameraPreview onReady={onCameraReady} />
            </div>
            {cameraNote ? <p className="mt-3 text-sm text-muted-foreground">{cameraNote}</p> : null}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <Button type="button" variant="ghost" onClick={onBack}>
              Back
            </Button>
            <Button
              type="button"
              className="rounded-full px-6"
              disabled={!phoneReady || !fullscreenReady || (!cameraReady && !allowWithoutCamera)}
              onClick={onStart}
            >
              Start assessment
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
