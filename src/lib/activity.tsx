import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { applyEnrollment } from "@/lib/course-access";
import { freeLimits, type LimitKey } from "@/lib/limits";
import { hasPaidPlan } from "@/lib/plans";
import { DEMO_USER_ID, useSession } from "@/lib/session";
import { currentStreak, demoContributionHistory } from "@/lib/student-badges";

export interface Booking {
  id: string;
  itemId: string;
  title: string;
  slot: string;
  status: "confirmed" | "cancelled";
}

export interface TestResult {
  id: string;
  testId: string;
  title: string;
  score: number;
  total: number;
  at: string;
  difficulty?: string;
}

export interface ResumeDoc {
  id: string;
  template: string;
  name: string;
  email: string;
  phone: string;
  education: string;
  experience: string;
  projects: string;
  skills: string;
}

export interface ActivityState {
  saved: string[];
  enrolled: string[];
  completedLessons: Record<string, string[]>;
  registrations: string[];
  bookings: Booking[];
  results: TestResult[];
  recentlyViewed: string[];
  likedArticles: string[];
  comments: Record<string, string[]>;
  skillUsed: Record<string, number>;
  codingUsed: string[];
  articlesUsed: string[];
  testsUsed: string[];
  hiringUsed: string[];
  resumes: ResumeDoc[];
  notifications: { id: string; text: string; read: boolean }[];
  streak: number;
  activeDays: string[];
  dayCounts: Record<string, number>;
}

const emptyState = (): ActivityState => ({
  saved: [],
  enrolled: [],
  completedLessons: {},
  registrations: [],
  bookings: [],
  results: [],
  recentlyViewed: [],
  likedArticles: [],
  comments: {},
  skillUsed: {},
  codingUsed: [],
  articlesUsed: [],
  testsUsed: [],
  hiringUsed: [],
  resumes: [],
  notifications: [],
  streak: 1,
  activeDays: [new Date().toISOString().slice(0, 10)],
  dayCounts: { [new Date().toISOString().slice(0, 10)]: 1 },
});

interface ActivityValue {
  ready: boolean;
  state: ActivityState;
  toggleSave: (id: string) => void;
  viewItem: (id: string) => void;
  enroll: (id: string, title: string) => void;
  enrollTrial: (id: string, title: string) => void;
  register: (id: string, title: string) => void;
  book: (itemId: string, title: string, slot: string) => void;
  cancelBooking: (id: string) => void;
  completeLesson: (courseId: string, lessonId: string) => void;
  addResult: (result: Omit<TestResult, "id" | "at">) => void;
  likeArticle: (id: string) => void;
  addComment: (id: string, text: string) => void;
  saveResume: (doc: ResumeDoc) => void;
  markRead: () => void;
  consume: (key: LimitKey, token: string) => boolean;
  remaining: (key: LimitKey) => number;
}

const noop = () => undefined;

const ActivityContext = createContext<ActivityValue>({
  ready: false,
  state: emptyState(),
  toggleSave: noop,
  viewItem: noop,
  enroll: noop,
  enrollTrial: noop,
  register: noop,
  book: noop,
  cancelBooking: noop,
  completeLesson: noop,
  addResult: noop,
  likeArticle: noop,
  addComment: noop,
  saveResume: noop,
  markRead: noop,
  consume: () => false,
  remaining: () => 0,
});

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function storageKey(userId: string) {
  return `iqmath.activity.${userId}`;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function monthKey() {
  return new Date().toISOString().slice(0, 7);
}

function stringList(value: unknown) {
  return Array.isArray(value) ? value.filter(isString) : [];
}

function numberRecord(value: unknown) {
  if (typeof value !== "object" || value === null) return {};
  const next: Record<string, number> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "number" && Number.isFinite(entry) && entry > 0) next[key] = entry;
  }
  return next;
}

function countsFromDays(days: string[], stored: Record<string, number>) {
  const next = { ...stored };
  for (const day of days) {
    if (!(day in next)) next[day] = 1;
  }
  return next;
}

function isBooking(value: unknown): value is Booking {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "itemId" in value &&
    "title" in value &&
    "slot" in value &&
    "status" in value &&
    typeof value.id === "string" &&
    typeof value.itemId === "string" &&
    typeof value.title === "string" &&
    typeof value.slot === "string" &&
    (value.status === "confirmed" || value.status === "cancelled")
  );
}

function isResult(value: unknown): value is TestResult {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "testId" in value &&
    "title" in value &&
    "score" in value &&
    "total" in value &&
    "at" in value &&
    typeof value.id === "string" &&
    typeof value.testId === "string" &&
    typeof value.title === "string" &&
    typeof value.score === "number" &&
    typeof value.total === "number" &&
    typeof value.at === "string"
  );
}

function isResume(value: unknown): value is ResumeDoc {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "template" in value &&
    "name" in value &&
    typeof value.id === "string" &&
    typeof value.template === "string" &&
    typeof value.name === "string"
  );
}

function persistDemoStreak(userId: string, state: ActivityState) {
  const next = withDemoStreak(userId, state);
  if (next === state) return state;
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(next));
  } catch {
    return next;
  }
  return next;
}

function readState(userId: string): ActivityState {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return persistDemoStreak(userId, emptyState());
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return persistDemoStreak(userId, emptyState());
    const base = emptyState();
    return persistDemoStreak(userId, {
      ...base,
      saved: "saved" in parsed ? stringList(parsed.saved) : [],
      enrolled: "enrolled" in parsed ? stringList(parsed.enrolled) : [],
      registrations: "registrations" in parsed ? stringList(parsed.registrations) : [],
      recentlyViewed: "recentlyViewed" in parsed ? stringList(parsed.recentlyViewed) : [],
      likedArticles: "likedArticles" in parsed ? stringList(parsed.likedArticles) : [],
      codingUsed: "codingUsed" in parsed ? stringList(parsed.codingUsed) : [],
      articlesUsed: "articlesUsed" in parsed ? stringList(parsed.articlesUsed) : [],
      testsUsed: "testsUsed" in parsed ? stringList(parsed.testsUsed) : [],
      hiringUsed: "hiringUsed" in parsed ? stringList(parsed.hiringUsed) : [],
      bookings:
        "bookings" in parsed && Array.isArray(parsed.bookings) ? parsed.bookings.filter(isBooking) : [],
      results:
        "results" in parsed && Array.isArray(parsed.results) ? parsed.results.filter(isResult) : [],
      resumes:
        "resumes" in parsed && Array.isArray(parsed.resumes) ? parsed.resumes.filter(isResume) : [],
      streak: "streak" in parsed && typeof parsed.streak === "number" ? parsed.streak : 1,
      activeDays: "activeDays" in parsed ? stringList(parsed.activeDays) : [todayKey()],
      dayCounts: countsFromDays(
        "activeDays" in parsed ? stringList(parsed.activeDays) : [todayKey()],
        "dayCounts" in parsed ? numberRecord(parsed.dayCounts) : {},
      ),
    });
  } catch {
    return persistDemoStreak(userId, emptyState());
  }
}

function withDemoStreak(userId: string, state: ActivityState): ActivityState {
  const hasRichHistory =
    state.activeDays.length >= 20 && Object.values(state.dayCounts).some((count) => count >= 5);
  if (userId !== DEMO_USER_ID || hasRichHistory) return state;
  const dayCounts = { ...demoContributionHistory(new Date()) };
  for (const [day, count] of Object.entries(state.dayCounts)) {
    dayCounts[day] = Math.max(dayCounts[day] ?? 0, count);
  }
  for (const day of state.activeDays) {
    dayCounts[day] = Math.max(dayCounts[day] ?? 0, 1);
  }
  const activeDays = Object.keys(dayCounts).toSorted();
  return {
    ...state,
    dayCounts,
    activeDays,
    streak: currentStreak(activeDays, todayKey()),
  };
}

export function ActivityProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const [state, setState] = useState<ActivityState>(emptyState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(user ? readState(user.id) : emptyState());
    setReady(true);
  }, [user]);

  const commit = useCallback(
    (updater: (current: ActivityState) => ActivityState) => {
      setState((current) => {
        const next = updater(current);
        if (user) localStorage.setItem(storageKey(user.id), JSON.stringify(next));
        return next;
      });
    },
    [user],
  );

  const notify = (current: ActivityState, text: string): ActivityState => ({
    ...current,
    notifications: [{ id: crypto.randomUUID(), text, read: false }, ...current.notifications].slice(
      0,
      20,
    ),
  });

  const markActive = (current: ActivityState): ActivityState => {
    const day = todayKey();
    const activeDays = current.activeDays.includes(day) ? current.activeDays : [...current.activeDays, day];
    return {
      ...current,
      activeDays,
      dayCounts: { ...current.dayCounts, [day]: (current.dayCounts[day] ?? 0) + 1 },
      streak: currentStreak(activeDays, day),
    };
  };

  const remaining = useCallback(
    (key: LimitKey) => {
      if (hasPaidPlan(user?.plan)) return 999;
      if (key === "skillPracticePerDay") {
        return Math.max(0, freeLimits.skillPracticePerDay - (state.skillUsed[todayKey()] ?? 0));
      }
      if (key === "mockTestsPerMonth") {
        return Math.max(
          0,
          freeLimits.mockTestsPerMonth - state.testsUsed.filter((id) => id.startsWith(monthKey())).length,
        );
      }
      if (key === "hiringTracksPerMonth") {
        return Math.max(
          0,
          freeLimits.hiringTracksPerMonth -
            state.hiringUsed.filter((id) => id.startsWith(monthKey())).length,
        );
      }
      if (key === "premiumArticlesPerMonth") {
        return Math.max(0, freeLimits.premiumArticlesPerMonth - state.articlesUsed.length);
      }
      if (key === "codingProblemsPerMonth") {
        return Math.max(0, freeLimits.codingProblemsPerMonth - state.codingUsed.length);
      }
      if (key === "resumeTemplates") return freeLimits.resumeTemplates;
      return Math.max(0, freeLimits.resumes - state.resumes.length);
    },
    [state, user],
  );

  const consume = useCallback(
    (key: LimitKey, token: string) => {
      if (hasPaidPlan(user?.plan)) return true;
      const monthToken = `${monthKey()}:${token}`;
      if (key === "mockTestsPerMonth" && state.testsUsed.includes(monthToken)) return true;
      if (key === "hiringTracksPerMonth" && state.hiringUsed.includes(monthToken)) return true;
      if (remaining(key) <= 0) {
        if (key === "codingProblemsPerMonth" && state.codingUsed.includes(token)) return true;
        if (key === "premiumArticlesPerMonth" && state.articlesUsed.includes(token)) return true;
        return false;
      }
      commit((current) => {
        const active = markActive(current);
        if (key === "skillPracticePerDay") {
          const day = todayKey();
          return {
            ...active,
            skillUsed: { ...active.skillUsed, [day]: (active.skillUsed[day] ?? 0) + 1 },
          };
        }
        if (key === "mockTestsPerMonth") {
          return { ...active, testsUsed: [...active.testsUsed, `${monthKey()}:${token}`] };
        }
        if (key === "hiringTracksPerMonth") {
          return { ...active, hiringUsed: [...active.hiringUsed, `${monthKey()}:${token}`] };
        }
        if (key === "premiumArticlesPerMonth" && !active.articlesUsed.includes(token)) {
          return { ...active, articlesUsed: [...active.articlesUsed, token] };
        }
        if (key === "codingProblemsPerMonth" && !active.codingUsed.includes(token)) {
          return { ...active, codingUsed: [...active.codingUsed, token] };
        }
        return active;
      });
      return true;
    },
    [commit, remaining, state.articlesUsed, state.codingUsed, state.hiringUsed, state.testsUsed, user],
  );

  const value = useMemo<ActivityValue>(
    () => ({
      ready,
      state,
      remaining,
      consume,
      toggleSave: (id) =>
        commit((current) => ({
          ...current,
          saved: current.saved.includes(id)
            ? current.saved.filter((entry) => entry !== id)
            : [...current.saved, id],
        })),
      viewItem: (id) =>
        commit((current) => ({
          ...current,
          recentlyViewed: [id, ...current.recentlyViewed.filter((entry) => entry !== id)].slice(0, 8),
        })),
      enroll: (id, title) => {
        if (user) applyEnrollment(user.id, id, "paid");
        commit((current) =>
          current.enrolled.includes(id)
            ? current
            : notify(
                { ...markActive(current), enrolled: [...current.enrolled, id] },
                `Enrolled in ${title}`,
              ),
        );
      },
      enrollTrial: (id, title) => {
        if (user) applyEnrollment(user.id, id, "trial");
        commit((current) =>
          current.enrolled.includes(id)
            ? current
            : notify(
                { ...markActive(current), enrolled: [...current.enrolled, id] },
                `Trial started for ${title}`,
              ),
        );
      },
      register: (id, title) =>
        commit((current) =>
          current.registrations.includes(id)
            ? current
            : notify(
                { ...markActive(current), registrations: [...current.registrations, id] },
                `Registered for ${title}`,
              ),
        ),
      book: (itemId, title, slot) =>
        commit((current) =>
          notify(
            {
              ...markActive(current),
              bookings: [
                { id: crypto.randomUUID(), itemId, title, slot, status: "confirmed" },
                ...current.bookings,
              ],
            },
            `Booked ${title}`,
          ),
        ),
      cancelBooking: (id) =>
        commit((current) => ({
          ...current,
          bookings: current.bookings.map((booking) =>
            booking.id === id ? { ...booking, status: "cancelled" } : booking,
          ),
        })),
      completeLesson: (courseId, lessonId) =>
        commit((current) => {
          const done = current.completedLessons[courseId] ?? [];
          const nextDone = done.includes(lessonId) ? done.filter((id) => id !== lessonId) : [...done, lessonId];
          return {
            ...markActive(current),
            completedLessons: { ...current.completedLessons, [courseId]: nextDone },
          };
        }),
      addResult: (result) =>
        commit((current) =>
          notify(
            {
              ...current,
              results: [
                { ...result, id: crypto.randomUUID(), at: new Date().toISOString() },
                ...current.results,
              ],
            },
            `Saved result for ${result.title}`,
          ),
        ),
      likeArticle: (id) =>
        commit((current) => ({
          ...current,
          likedArticles: current.likedArticles.includes(id)
            ? current.likedArticles.filter((entry) => entry !== id)
            : [...current.likedArticles, id],
        })),
      addComment: (id, text) =>
        commit((current) => ({
          ...current,
          comments: { ...current.comments, [id]: [...(current.comments[id] ?? []), text] },
        })),
      saveResume: (doc) =>
        commit((current) => {
          const exists = current.resumes.some((entry) => entry.id === doc.id);
          const resumes = exists
            ? current.resumes.map((entry) => (entry.id === doc.id ? doc : entry))
            : [...current.resumes, doc];
          return notify({ ...current, resumes }, "Resume saved");
        }),
      markRead: () =>
        commit((current) => ({
          ...current,
          notifications: current.notifications.map((note) => ({ ...note, read: true })),
        })),
    }),
    [commit, consume, ready, remaining, state, user],
  );

  return <ActivityContext.Provider value={value}>{children}</ActivityContext.Provider>;
}

export function useActivity() {
  return useContext(ActivityContext);
}

export function readStoredActivity(userId: string) {
  return readState(userId);
}

export function writeStoredActivity(userId: string, state: ActivityState) {
  localStorage.setItem(storageKey(userId), JSON.stringify(state));
}

export function enrollUserInCourses(userId: string, courseIds: string[], titles: Record<string, string>) {
  const current = readState(userId);
  const missing = courseIds.filter((id) => !current.enrolled.includes(id));
  for (const courseId of courseIds) applyEnrollment(userId, courseId, "paid");
  if (missing.length === 0) return current;
  const next = {
    ...current,
    enrolled: [...current.enrolled, ...missing],
    notifications: [
      ...missing.map((id) => ({
        id: crypto.randomUUID(),
        text: `Enrolled in ${titles[id] ?? "a course"}`,
        read: false,
      })),
      ...current.notifications,
    ],
  };
  writeStoredActivity(userId, next);
  return next;
}

export function courseHasEnrollments(courseId: string, userIds: string[]) {
  return userIds.some((userId) => readState(userId).enrolled.includes(courseId));
}

export function notifyUsers(userIds: string[], text: string) {
  for (const userId of userIds) {
    const current = readState(userId);
    writeStoredActivity(userId, {
      ...current,
      notifications: [{ id: crypto.randomUUID(), text, read: false }, ...current.notifications].slice(0, 20),
    });
  }
}
