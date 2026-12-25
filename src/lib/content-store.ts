import { careerRoles, pageContent, type ContentPageData, type ContentSection } from "@/lib/page-content";
import { cloudSkillQuestions } from "@/lib/cloud-practice";
import {
  articleBodies,
  codingProblems,
  mockTests,
  skillQuestions,
  type ChoiceQuestion,
} from "@/lib/questions";
import { homeFaqs, homeHero, homeReviews } from "@/lib/site-data";

export interface CodingProblem {
  prompt: string;
  starter: string;
  hint: string;
  solution: string;
  samples: { input: string; output: string }[];
}

export interface MockTestContent {
  minutes: number;
  questions: ChoiceQuestion[];
}

export interface ArticleContent {
  free: string;
  full: string;
}

export type LessonType = "video" | "note" | "quiz" | "assignment" | "code_test" | "live_class" | "live_test";
export type ChallengeDifficulty = "Easy" | "Medium" | "Hard";

export interface CodeTestCase {
  input: string;
  output: string;
  hidden?: boolean;
}

export interface CodeTestProblem {
  title: string;
  description: string;
  difficulty: ChallengeDifficulty;
  testCases: CodeTestCase[];
}

export interface ResourceLink {
  title: string;
  link: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  notes: string;
  type: LessonType;
  url: string;
  module: string;
  resourceLinks: ResourceLink[];
  instructions: string;
  mandatory: boolean;
  testConfig: CodeTestProblem[];
  startTime: string;
  endTime: string;
}

export interface HomeHeroCopy {
  lead: string;
  accent: string;
  description: string;
  note: string;
}

export interface HomeReview {
  name: string;
  role: string;
  quote: string;
  certified: boolean;
  image: string;
}

export interface SiteFaq {
  q: string;
  a: string;
}

export interface CareerRole {
  id: string;
  title: string;
  team: string;
  location: string;
  summary: string;
}

export const pageIds = ["about", "help", "careers", "terms", "privacy", "refunds"] as const;
export type PageId = (typeof pageIds)[number];

export interface ContentOverrides {
  skills: Record<string, ChoiceQuestion[]>;
  tests: Record<string, MockTestContent>;
  coding: Record<string, CodingProblem>;
  articles: Record<string, ArticleContent>;
  courses: Record<string, CourseLesson[]>;
  pages: Partial<Record<PageId, ContentPageData>>;
  faqs: SiteFaq[] | null;
  hero: HomeHeroCopy | null;
  reviews: HomeReview[] | null;
  careers: CareerRole[] | null;
}

const CONTENT_KEY = "iqmath.content";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isPageId(value: string): value is PageId {
  return pageIds.some((id) => id === value);
}

function isChoiceQuestion(value: unknown): value is ChoiceQuestion {
  if (!isRecord(value)) return false;
  return (
    typeof value["id"] === "string" &&
    typeof value["prompt"] === "string" &&
    Array.isArray(value["options"]) &&
    value["options"].every((entry) => typeof entry === "string") &&
    typeof value["answer"] === "number" &&
    typeof value["hint"] === "string" &&
    typeof value["solution"] === "string" &&
    typeof value["topic"] === "string" &&
    (value["difficulty"] === "Easy" || value["difficulty"] === "Medium" || value["difficulty"] === "Hard")
  );
}

function isCodingProblem(value: unknown): value is CodingProblem {
  if (!isRecord(value)) return false;
  return (
    typeof value["prompt"] === "string" &&
    typeof value["starter"] === "string" &&
    typeof value["hint"] === "string" &&
    typeof value["solution"] === "string" &&
    Array.isArray(value["samples"]) &&
    value["samples"].every(
      (sample) =>
        isRecord(sample) && typeof sample["input"] === "string" && typeof sample["output"] === "string",
    )
  );
}

function isMockTest(value: unknown): value is MockTestContent {
  if (!isRecord(value)) return false;
  return typeof value["minutes"] === "number" && Array.isArray(value["questions"]) && value["questions"].every(isChoiceQuestion);
}

function isArticle(value: unknown): value is ArticleContent {
  if (!isRecord(value)) return false;
  return typeof value["free"] === "string" && typeof value["full"] === "string";
}

function isResourceLink(value: unknown): value is ResourceLink {
  if (!isRecord(value)) return false;
  return typeof value["title"] === "string" && typeof value["link"] === "string";
}

export function isLessonType(value: unknown): value is LessonType {
  return (
    value === "video" ||
    value === "note" ||
    value === "quiz" ||
    value === "assignment" ||
    value === "code_test" ||
    value === "live_class" ||
    value === "live_test"
  );
}

function isChallengeDifficulty(value: unknown): value is ChallengeDifficulty {
  return value === "Easy" || value === "Medium" || value === "Hard";
}

function isCodeTestCase(value: unknown): value is CodeTestCase {
  if (!isRecord(value)) return false;
  return typeof value["input"] === "string" && typeof value["output"] === "string";
}

export function isCodeTestProblem(value: unknown): value is CodeTestProblem {
  if (!isRecord(value)) return false;
  return (
    typeof value["title"] === "string" &&
    typeof value["description"] === "string" &&
    isChallengeDifficulty(value["difficulty"]) &&
    Array.isArray(value["testCases"]) &&
    value["testCases"].every(isCodeTestCase)
  );
}

export function readCodeTestProblems(value: unknown): CodeTestProblem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isCodeTestProblem).slice(0, 3);
}

export function emptyLesson(partial: Partial<CourseLesson> & Pick<CourseLesson, "id" | "title">): CourseLesson {
  return {
    id: partial.id,
    title: partial.title,
    notes: partial.notes ?? "",
    type: partial.type ?? "video",
    url: partial.url ?? "",
    module: partial.module ?? "Lessons",
    resourceLinks: partial.resourceLinks ?? [],
    instructions: partial.instructions ?? "",
    mandatory: partial.mandatory ?? false,
    testConfig: partial.testConfig ?? [],
    startTime: partial.startTime ?? "",
    endTime: partial.endTime ?? "",
  };
}

export function normalizeLesson(value: unknown): CourseLesson | null {
  if (!isRecord(value)) return null;
  if (typeof value["id"] !== "string" || typeof value["title"] !== "string") return null;
  const notes = typeof value["notes"] === "string" ? value["notes"] : "";
  const url = typeof value["url"] === "string" ? value["url"] : "";
  const type = isLessonType(value["type"]) ? value["type"] : url ? "video" : "note";
  const moduleName = typeof value["module"] === "string" && value["module"].trim() ? value["module"] : "Lessons";
  const resourceLinks = Array.isArray(value["resourceLinks"]) ? value["resourceLinks"].filter(isResourceLink) : [];
  const testConfig = Array.isArray(value["testConfig"]) ? value["testConfig"].filter(isCodeTestProblem).slice(0, 3) : [];
  return {
    id: value["id"],
    title: value["title"],
    notes,
    type,
    url,
    module: moduleName,
    resourceLinks,
    instructions: typeof value["instructions"] === "string" ? value["instructions"] : "",
    mandatory: value["mandatory"] === true,
    testConfig,
    startTime: typeof value["startTime"] === "string" ? value["startTime"] : "",
    endTime: typeof value["endTime"] === "string" ? value["endTime"] : "",
  };
}

function isSection(value: unknown): value is ContentSection {
  if (!isRecord(value)) return false;
  return typeof value["heading"] === "string" && typeof value["body"] === "string";
}

function isPage(value: unknown): value is ContentPageData {
  if (!isRecord(value)) return false;
  return (
    typeof value["title"] === "string" &&
    typeof value["intro"] === "string" &&
    Array.isArray(value["sections"]) &&
    value["sections"].every(isSection)
  );
}

function isFaq(value: unknown): value is SiteFaq {
  if (!isRecord(value)) return false;
  return typeof value["q"] === "string" && typeof value["a"] === "string";
}

function isHero(value: unknown): value is HomeHeroCopy {
  if (!isRecord(value)) return false;
  return (
    typeof value["lead"] === "string" &&
    typeof value["accent"] === "string" &&
    typeof value["description"] === "string" &&
    typeof value["note"] === "string"
  );
}

function isReview(value: unknown): value is HomeReview {
  if (!isRecord(value)) return false;
  return (
    typeof value["name"] === "string" &&
    typeof value["role"] === "string" &&
    typeof value["quote"] === "string" &&
    typeof value["certified"] === "boolean" &&
    typeof value["image"] === "string"
  );
}

function isCareer(value: unknown): value is CareerRole {
  if (!isRecord(value)) return false;
  return (
    typeof value["id"] === "string" &&
    typeof value["title"] === "string" &&
    typeof value["team"] === "string" &&
    typeof value["location"] === "string" &&
    typeof value["summary"] === "string"
  );
}

function readMap<T>(value: unknown, guard: (entry: unknown) => entry is T): Record<string, T> {
  if (!isRecord(value)) return {};
  const next: Record<string, T> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (guard(entry)) next[key] = entry;
  }
  return next;
}

function readCourses(value: unknown): Record<string, CourseLesson[]> {
  if (!isRecord(value)) return {};
  const next: Record<string, CourseLesson[]> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (!Array.isArray(entry)) continue;
    const legacy = entry.length > 0 && entry.every((item) => isRecord(item) && !("url" in item) && !("type" in item));
    if (legacy) continue;
    const lessons = entry.flatMap((item) => {
      const lesson = normalizeLesson(item);
      return lesson ? [lesson] : [];
    });
    if (lessons.length > 0) next[key] = lessons;
  }
  return next;
}

function seedPage(id: PageId): ContentPageData {
  const page = pageContent[id];
  return {
    title: page.title,
    intro: page.intro,
    sections: page.sections.map((section) => ({ heading: section.heading, body: section.body })),
  };
}

export function emptyContent(): ContentOverrides {
  return {
    skills: {},
    tests: {},
    coding: {},
    articles: {},
    courses: {},
    pages: {},
    faqs: null,
    hero: null,
    reviews: null,
    careers: null,
  };
}

export function readContentOverrides(): ContentOverrides {
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    if (!raw) return emptyContent();
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return emptyContent();
    const pages: Partial<Record<PageId, ContentPageData>> = {};
    if (isRecord(parsed["pages"])) {
      for (const [key, entry] of Object.entries(parsed["pages"])) {
        if (isPageId(key) && isPage(entry)) pages[key] = entry;
      }
    }
    return {
      skills: readMap(parsed["skills"], (entry): entry is ChoiceQuestion[] => Array.isArray(entry) && entry.every(isChoiceQuestion)),
      tests: readMap(parsed["tests"], isMockTest),
      coding: readMap(parsed["coding"], isCodingProblem),
      articles: readMap(parsed["articles"], isArticle),
      courses: readCourses(parsed["courses"]),
      pages,
      faqs: Array.isArray(parsed["faqs"]) && parsed["faqs"].every(isFaq) ? parsed["faqs"] : null,
      hero: isHero(parsed["hero"]) ? parsed["hero"] : null,
      reviews: Array.isArray(parsed["reviews"]) && parsed["reviews"].every(isReview) ? parsed["reviews"] : null,
      careers: Array.isArray(parsed["careers"]) && parsed["careers"].every(isCareer) ? parsed["careers"] : null,
    };
  } catch {
    return emptyContent();
  }
}

export function writeContentOverrides(content: ContentOverrides) {
  localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
}

export function mergeContent(overrides: ContentOverrides) {
  const pages = {
    about: overrides.pages.about ?? seedPage("about"),
    help: overrides.pages.help ?? seedPage("help"),
    careers: overrides.pages.careers ?? seedPage("careers"),
    terms: overrides.pages.terms ?? seedPage("terms"),
    privacy: overrides.pages.privacy ?? seedPage("privacy"),
    refunds: overrides.pages.refunds ?? seedPage("refunds"),
  };
  return {
    skills: { ...skillQuestions, ...cloudSkillQuestions, ...overrides.skills },
    tests: { ...mockTests, ...overrides.tests },
    coding: { ...codingProblems, ...overrides.coding },
    articles: { ...articleBodies, ...overrides.articles },
    courses: overrides.courses,
    pages,
    faqs: overrides.faqs ?? homeFaqs.map((faq) => ({ q: faq.q, a: faq.a })),
    hero: overrides.hero ?? {
      lead: homeHero.lead,
      accent: homeHero.accent,
      description: homeHero.description,
      note: homeHero.note,
    },
    reviews:
      overrides.reviews ??
      homeReviews.map((review) => ({
        name: review.name,
        role: review.role,
        quote: review.quote,
        certified: review.certified,
        image: review.image,
      })),
    careers:
      overrides.careers ??
      careerRoles.map((role) => ({
        id: role.id,
        title: role.title,
        team: role.team,
        location: role.location,
        summary: role.summary,
      })),
  };
}

export type LiveContent = ReturnType<typeof mergeContent>;
