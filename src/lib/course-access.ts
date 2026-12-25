import { readLms, writeLms, type CourseEnrollment } from "@/lib/lms-store";

export type AccessReason = "instructor" | "enrolled" | "not_enrolled" | "trial_expired" | "unpublished";

export interface CourseAccess {
  canPlay: boolean;
  reason: AccessReason;
  enrollmentType?: CourseEnrollment["type"];
}

export function enrollmentFor(userId: string, courseId: string, enrollments = readLms().enrollments) {
  return enrollments.find((entry) => entry.userId === userId && entry.courseId === courseId) ?? null;
}

export function trialExpired(enrollment: CourseEnrollment, nowMs: number) {
  if (enrollment.type !== "trial" || !enrollment.expiresAt) return false;
  return Date.parse(enrollment.expiresAt) <= nowMs;
}

export function courseAccess(options: {
  courseId: string;
  published: boolean;
  instructor: boolean;
  userId: string | null;
  enrolledIds: string[];
  nowMs: number;
}): CourseAccess {
  if (options.instructor) return { canPlay: true, reason: "instructor" };
  if (!options.published) return { canPlay: false, reason: "unpublished" };
  if (!options.userId) return { canPlay: false, reason: "not_enrolled" };
  const enrollment = enrollmentFor(options.userId, options.courseId);
  const listed = options.enrolledIds.includes(options.courseId);
  if (!enrollment && !listed) return { canPlay: false, reason: "not_enrolled" };
  if (enrollment && trialExpired(enrollment, options.nowMs)) {
    return { canPlay: false, reason: "trial_expired", enrollmentType: "trial" };
  }
  return {
    canPlay: true,
    reason: "enrolled",
    enrollmentType: enrollment?.type ?? "paid",
  };
}

export function recordEnrollment(userId: string, courseId: string, type: CourseEnrollment["type"], nowMs: number) {
  const state = readLms();
  const existing = enrollmentFor(userId, courseId, state.enrollments);
  if (existing?.type === "paid" && type === "trial") return state;
  const expiresAt = type === "trial" ? new Date(nowMs + 7 * 24 * 60 * 60 * 1000).toISOString() : null;
  const next = state.enrollments.filter((entry) => !(entry.userId === userId && entry.courseId === courseId));
  next.push({ userId, courseId, type, expiresAt });
  return { ...state, enrollments: next };
}

export function applyEnrollment(userId: string, courseId: string, type: CourseEnrollment["type"], nowMs = Date.now()) {
  writeLms(recordEnrollment(userId, courseId, type, nowMs));
}

export function isCoursePublished(courseId: string, hiddenIds: string[]) {
  const meta = readLms().courses[courseId];
  if (hiddenIds.includes(courseId)) return false;
  return meta ? meta.published : true;
}

export function removeUserLmsRecords(userId: string) {
  const state = readLms();
  writeLms({
    ...state,
    enrollments: state.enrollments.filter((entry) => entry.userId !== userId),
    solves: state.solves.filter((entry) => entry.userId !== userId),
    arenaResults: state.arenaResults.filter((entry) => entry.userId !== userId),
  });
}
