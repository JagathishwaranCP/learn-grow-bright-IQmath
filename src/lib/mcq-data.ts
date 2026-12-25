import type { ListingKind } from "@/lib/catalog";
import type { ChoiceQuestion } from "@/lib/questions";

export type McqKind = "skill" | "test" | "hiring";

export type ComfortLevel = "beginner" | "basic" | "intermediate" | "advanced" | "expert";

export interface ComfortOption {
  id: ComfortLevel;
  title: string;
  blurb: string;
  pro: boolean;
}

export const comfortLevels: ComfortOption[] = [
  { id: "beginner", title: "Beginner", blurb: "Just getting started or learning basics", pro: false },
  { id: "basic", title: "Basic", blurb: "Understand fundamentals, need practice", pro: false },
  { id: "intermediate", title: "Intermediate", blurb: "Comfortable with most concepts", pro: true },
  { id: "advanced", title: "Advanced", blurb: "Strong understanding, can solve complex problems", pro: true },
  { id: "expert", title: "Expert", blurb: "Highly experienced, looking for top performance", pro: true },
];

export function isComfortLevel(value: string): value is ComfortLevel {
  return comfortLevels.some((entry) => entry.id === value);
}

export function mcqKindFromListing(kind: ListingKind): McqKind | null {
  if (kind === "skill-topic") return "skill";
  if (kind === "mock-test") return "test";
  if (kind === "hiring-track") return "hiring";
  return null;
}

export function listingKindFromMcq(kind: McqKind): ListingKind {
  if (kind === "test") return "mock-test";
  if (kind === "hiring") return "hiring-track";
  return "skill-topic";
}

export function playPath(kind: McqKind, slug: string) {
  if (kind === "test") return `/practice/tests/${slug}/attempt`;
  if (kind === "hiring") return `/practice/hiring/${slug}/play`;
  return `/practice/skills/${slug}/play`;
}

export function listingPath(kind: McqKind, signedIn = false) {
  const path = kind === "test" ? "/practice/tests" : kind === "hiring" ? "/practice/hiring" : "/practice/skills";
  return signedIn ? `/dashboard/catalog${path}` : path;
}

export function questionsForLevel(questions: ChoiceQuestion[], level: ComfortLevel) {
  const allowed =
    level === "beginner"
      ? (["Easy"] as const)
      : level === "basic"
        ? (["Easy", "Medium"] as const)
        : level === "intermediate"
          ? (["Medium"] as const)
          : level === "advanced"
            ? (["Medium", "Hard"] as const)
            : (["Hard"] as const);
  const filtered = questions.filter((entry) => allowed.some((difficulty) => difficulty === entry.difficulty));
  return filtered.length > 0 ? filtered : questions;
}

export function minutesFor(kind: McqKind, testMinutes: number | undefined, count: number) {
  if (kind === "test" && testMinutes && testMinutes > 0) return testMinutes;
  return Math.max(8, count);
}

export function formatClock(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return `${String(hours).padStart(2, "0")} : ${String(minutes).padStart(2, "0")} : ${String(seconds).padStart(2, "0")}`;
}

export const guidelineSections = [
  {
    id: "instructions",
    title: "Key Instructions",
    items: [
      "Submit answers one question at a time. An unanswered question is not recorded.",
      "The timer keeps running while you move between questions.",
      "After you submit a question, that answer is stored and cannot be changed.",
      "Use Re-visit if you want to return to a question later.",
      "This is sample practice content for IQmath, not an official company assessment.",
    ],
  },
  {
    id: "timelines",
    title: "Timelines & Questions",
    items: [
      "The section timer starts when you enter the assessment.",
      "When the timer reaches zero, the assessment submits automatically.",
      "You can move between questions with Previous, Next, or the numbered palette.",
    ],
  },
  {
    id: "marking",
    title: "Marking",
    items: [
      "Each question carries 1.00 mark.",
      "There is no negative marking in this sample template.",
      "Your score is the count of correct submitted answers.",
    ],
  },
  {
    id: "proctoring",
    title: "Proctoring Guidelines",
    items: [
      "Keep this window in full screen while the assessment is running.",
      "Keep your camera on and your face visible during the assessment.",
      "Keep phones and extra devices away from the desk.",
      "Do not switch tabs if you want a clean practice attempt.",
    ],
  },
  {
    id: "sections",
    title: "Sections Guidelines",
    items: [
      "This sample assessment has one section.",
      "Finish ends the attempt. Next moves forward without saving an answer until you submit.",
    ],
  },
] as const;
