import type { ChallengeDifficulty, CodeTestCase } from "@/lib/content-store";

export type CourseKind = "standard" | "coding";
export type CodingLanguage = "python" | "java" | "cpp" | "javascript";
export type EnrollmentType = "paid" | "trial";

export interface CourseMeta {
  courseId: string;
  courseType: CourseKind;
  language: CodingLanguage | null;
  published: boolean;
  instructorId: string;
  certPrefix: string;
  certCode: string;
}

export interface CodingChallenge {
  id: string;
  courseId: string;
  title: string;
  description: string;
  difficulty: ChallengeDifficulty;
  testCases: CodeTestCase[];
}

export interface ArenaProblem {
  id: string;
  title: string;
  description: string;
  difficulty: ChallengeDifficulty;
  testCases: CodeTestCase[];
}

export interface ArenaTest {
  id: string;
  title: string;
  passKey: string;
  timeLimit: number;
  instructorId: string;
  createdAt: string;
  problems: ArenaProblem[];
}

export interface ArenaResult {
  id: string;
  testId: string;
  userId: string;
  studentName: string;
  email: string;
  score: number;
  problemsSolved: number;
  timeTaken: string;
  submittedAt: string;
}

export interface ChallengeSolve {
  userId: string;
  challengeId: string;
  code: string;
  solvedAt: string;
}

export interface CourseEnrollment {
  userId: string;
  courseId: string;
  type: EnrollmentType;
  expiresAt: string | null;
}

export interface LmsState {
  courses: Record<string, CourseMeta>;
  challenges: CodingChallenge[];
  solves: ChallengeSolve[];
  enrollments: CourseEnrollment[];
  arenas: ArenaTest[];
  arenaResults: ArenaResult[];
  messages: { id: string; text: string; at: string }[];
}

const LMS_KEY = "iqmath.lms";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isCourseKind(value: unknown): value is CourseKind {
  return value === "standard" || value === "coding";
}

export function isCodingLanguage(value: unknown): value is CodingLanguage {
  return value === "python" || value === "java" || value === "cpp" || value === "javascript";
}

export function isChallengeDifficulty(value: unknown): value is ChallengeDifficulty {
  return value === "Easy" || value === "Medium" || value === "Hard";
}

function isTestCase(value: unknown): value is CodeTestCase {
  return isRecord(value) && typeof value["input"] === "string" && typeof value["output"] === "string";
}

function emptyLms(): LmsState {
  return {
    courses: {},
    challenges: [],
    solves: [],
    enrollments: [],
    arenas: [],
    arenaResults: [],
    messages: [],
  };
}

function readMeta(value: unknown): CourseMeta | null {
  if (!isRecord(value) || typeof value["courseId"] !== "string") return null;
  if (!isCourseKind(value["courseType"])) return null;
  const language = value["language"] === null || isCodingLanguage(value["language"]) ? value["language"] : null;
  return {
    courseId: value["courseId"],
    courseType: value["courseType"],
    language: value["courseType"] === "coding" ? language : null,
    published: value["published"] === true,
    instructorId: typeof value["instructorId"] === "string" ? value["instructorId"] : "",
    certPrefix: typeof value["certPrefix"] === "string" ? value["certPrefix"] : "IQ",
    certCode: typeof value["certCode"] === "string" ? value["certCode"] : "CRS",
  };
}

function readChallenge(value: unknown): CodingChallenge | null {
  if (!isRecord(value) || typeof value["id"] !== "string" || typeof value["courseId"] !== "string") return null;
  if (typeof value["title"] !== "string" || typeof value["description"] !== "string") return null;
  if (!isChallengeDifficulty(value["difficulty"])) return null;
  const testCases = Array.isArray(value["testCases"]) ? value["testCases"].filter(isTestCase) : [];
  return {
    id: value["id"],
    courseId: value["courseId"],
    title: value["title"],
    description: value["description"],
    difficulty: value["difficulty"],
    testCases,
  };
}

export function readLms(): LmsState {
  try {
    const raw = localStorage.getItem(LMS_KEY);
    if (!raw) return emptyLms();
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return emptyLms();
    const courses: Record<string, CourseMeta> = {};
    if (isRecord(parsed["courses"])) {
      for (const [key, entry] of Object.entries(parsed["courses"])) {
        const meta = readMeta(entry);
        if (meta) courses[key] = meta;
      }
    }
    return {
      courses,
      challenges: Array.isArray(parsed["challenges"])
        ? parsed["challenges"].flatMap((entry) => {
            const challenge = readChallenge(entry);
            return challenge ? [challenge] : [];
          })
        : [],
      solves: Array.isArray(parsed["solves"])
        ? parsed["solves"].flatMap((entry) => {
            if (!isRecord(entry) || typeof entry["userId"] !== "string" || typeof entry["challengeId"] !== "string") {
              return [];
            }
            return [
              {
                userId: entry["userId"],
                challengeId: entry["challengeId"],
                code: typeof entry["code"] === "string" ? entry["code"] : "",
                solvedAt: typeof entry["solvedAt"] === "string" ? entry["solvedAt"] : "",
              },
            ];
          })
        : [],
      enrollments: Array.isArray(parsed["enrollments"])
        ? parsed["enrollments"].flatMap((entry) => {
            if (!isRecord(entry) || typeof entry["userId"] !== "string" || typeof entry["courseId"] !== "string") {
              return [];
            }
            const type = entry["type"] === "trial" ? "trial" : "paid";
            return [
              {
                userId: entry["userId"],
                courseId: entry["courseId"],
                type,
                expiresAt: typeof entry["expiresAt"] === "string" ? entry["expiresAt"] : null,
              },
            ];
          })
        : [],
      arenas: Array.isArray(parsed["arenas"]) ? parsed["arenas"].flatMap(readArena) : [],
      arenaResults: Array.isArray(parsed["arenaResults"]) ? parsed["arenaResults"].flatMap(readArenaResult) : [],
      messages: Array.isArray(parsed["messages"])
        ? parsed["messages"].flatMap((entry) => {
            if (!isRecord(entry) || typeof entry["id"] !== "string" || typeof entry["text"] !== "string") return [];
            return [{ id: entry["id"], text: entry["text"], at: typeof entry["at"] === "string" ? entry["at"] : "" }];
          })
        : [],
    };
  } catch {
    return emptyLms();
  }
}

function readArena(value: unknown): ArenaTest[] {
  if (!isRecord(value) || typeof value["id"] !== "string" || typeof value["title"] !== "string") return [];
  const problems = Array.isArray(value["problems"])
    ? value["problems"].flatMap((entry) => {
        if (!isRecord(entry) || typeof entry["id"] !== "string" || typeof entry["title"] !== "string") return [];
        if (typeof entry["description"] !== "string" || !isChallengeDifficulty(entry["difficulty"])) return [];
        return [
          {
            id: entry["id"],
            title: entry["title"],
            description: entry["description"],
            difficulty: entry["difficulty"],
            testCases: Array.isArray(entry["testCases"]) ? entry["testCases"].filter(isTestCase) : [],
          },
        ];
      })
    : [];
  return [
    {
      id: value["id"],
      title: value["title"],
      passKey: typeof value["passKey"] === "string" ? value["passKey"] : "",
      timeLimit: typeof value["timeLimit"] === "number" ? value["timeLimit"] : 60,
      instructorId: typeof value["instructorId"] === "string" ? value["instructorId"] : "",
      createdAt: typeof value["createdAt"] === "string" ? value["createdAt"] : "",
      problems,
    },
  ];
}

function readArenaResult(value: unknown): ArenaResult[] {
  if (!isRecord(value) || typeof value["id"] !== "string" || typeof value["testId"] !== "string") return [];
  if (typeof value["userId"] !== "string") return [];
  return [
    {
      id: value["id"],
      testId: value["testId"],
      userId: value["userId"],
      studentName: typeof value["studentName"] === "string" ? value["studentName"] : "",
      email: typeof value["email"] === "string" ? value["email"] : "",
      score: typeof value["score"] === "number" ? value["score"] : 0,
      problemsSolved: typeof value["problemsSolved"] === "number" ? value["problemsSolved"] : 0,
      timeTaken: typeof value["timeTaken"] === "string" ? value["timeTaken"] : "",
      submittedAt: typeof value["submittedAt"] === "string" ? value["submittedAt"] : "",
    },
  ];
}

export function writeLms(state: LmsState) {
  localStorage.setItem(LMS_KEY, JSON.stringify(state));
}

export function courseMeta(courseId: string, state = readLms()): CourseMeta {
  return (
    state.courses[courseId] ?? {
      courseId,
      courseType: "standard",
      language: null,
      published: true,
      instructorId: "",
      certPrefix: "IQ",
      certCode: "CRS",
    }
  );
}

export function saveCourseMeta(meta: CourseMeta) {
  const state = readLms();
  writeLms({ ...state, courses: { ...state.courses, [meta.courseId]: meta } });
}

export function certCodeFromTitle(title: string) {
  const letters = title.replace(/[^A-Za-z]/g, "").toUpperCase();
  return (letters.slice(0, 3) || "CRS").padEnd(3, "X");
}

export function publicTestCases(cases: CodeTestCase[]) {
  return cases.filter((entry) => entry.hidden !== true);
}
