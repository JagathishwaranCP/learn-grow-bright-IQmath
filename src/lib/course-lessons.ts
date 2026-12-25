import { emptyLesson, type CourseLesson } from "@/lib/content-store";

function videoLesson(
  id: string,
  module: string,
  title: string,
  url: string,
  notes: string,
  resourceLinks: CourseLesson["resourceLinks"] = [],
): CourseLesson {
  return emptyLesson({ id, title, notes, type: "video", url, module, resourceLinks });
}

export const defaultLessons: CourseLesson[] = [
  videoLesson(
    "l1",
    "Getting started",
    "Welcome and how this course works",
    "https://www.youtube.com/watch?v=Tm98lnrlbMA",
    "Start here to see how recorded lessons, checkpoints and completion work.",
  ),
  videoLesson(
    "l2",
    "Getting started",
    "Core idea",
    "https://www.youtube.com/watch?v=tHYis-DP0oU",
    "Work through the main idea for this course before the examples.",
  ),
  videoLesson(
    "l3",
    "Worked practice",
    "Worked examples",
    "https://www.youtube.com/watch?v=CLWpkv6ccpA",
    "Follow sample problems, then try the next checkpoint.",
  ),
  emptyLesson({
    id: "l4",
    title: "Checkpoint notes",
    notes: "Review the lesson notes, then mark this checkpoint complete.",
    type: "note",
    module: "Worked practice",
  }),
];

export const seedCourseLessons: Record<string, CourseLesson[]> = {
  "algebra-foundations": [
    videoLesson(
      "alg-1",
      "Introduction to algebra",
      "Why algebra uses letters",
      "https://www.youtube.com/watch?v=Tm98lnrlbMA",
      "See why unknown values are written with symbols before solving equations.",
      [{ title: "Khan Academy algebra overview", link: "https://www.khanacademy.org/math/algebra" }],
    ),
    videoLesson(
      "alg-2",
      "Introduction to algebra",
      "What is a variable?",
      "https://www.youtube.com/watch?v=tHYis-DP0oU",
      "A variable is a symbol that can stand for different values.",
    ),
    videoLesson(
      "alg-3",
      "Expressions",
      "Combining like terms",
      "https://www.youtube.com/watch?v=CLWpkv6ccpA",
      "Add only the terms that share the same variable part.",
    ),
    videoLesson(
      "alg-4",
      "Graphs",
      "Introduction to the coordinate plane",
      "https://www.youtube.com/watch?v=N4nrdf0yYfM",
      "Plot points and read a graph before later equation work.",
    ),
  ],
};

export function lessonsForCourse(slug: string, overrides: Record<string, CourseLesson[]>) {
  const saved = overrides[slug];
  if (saved) return saved;
  return seedCourseLessons[slug] ?? defaultLessons;
}
