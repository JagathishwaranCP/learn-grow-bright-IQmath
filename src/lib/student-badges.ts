import type { ActivityState } from "@/lib/activity";

export interface StudentBadge {
  id: string;
  title: string;
  note: string;
}

export function studentBadges(state: ActivityState): StudentBadge[] {
  const badges: StudentBadge[] = [
    {
      id: "welcome",
      title: "Welcome learner",
      note: "You created an IQmath account and started your dashboard.",
    },
  ];
  if (state.streak >= 2) {
    badges.push({
      id: "streak",
      title: "Steady start",
      note: `You kept a ${state.streak}-day learning streak.`,
    });
  }
  if (state.registrations.length > 0) {
    badges.push({
      id: "register",
      title: "First challenge",
      note: "You registered for a workshop, competition or campus event.",
    });
  }
  if (state.enrolled.length > 0) {
    badges.push({
      id: "enroll",
      title: "Course starter",
      note: "You enrolled in a course.",
    });
  }
  if (state.results.length > 0) {
    badges.push({
      id: "result",
      title: "Practice check",
      note: "You saved a mock test result.",
    });
  }
  return badges;
}

export function utcDayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addUtcDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + amount);
  return next;
}

export function contributionWeeks(today: Date) {
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = addUtcDays(end, -364);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const weeks: Date[][] = [];
  let cursor = start.getTime();
  const endTime = end.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  while (cursor <= endTime || new Date(cursor).getUTCDay() !== 0) {
    const week: Date[] = [];
    for (let day = 0; day < 7; day += 1) {
      week.push(new Date(cursor));
      cursor += dayMs;
    }
    weeks.push(week);
    if (weeks.length > 60) break;
  }
  return weeks;
}

export function currentStreak(days: string[], todayKey: string) {
  const set = new Set(days);
  const cursor = new Date(`${todayKey}T00:00:00.000Z`);
  if (!set.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!set.has(utcDayKey(cursor))) return 0;
  }
  let count = 0;
  while (set.has(utcDayKey(cursor))) {
    count += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return count;
}

export function longestStreak(days: string[]) {
  const unique = [...new Set(days)].toSorted();
  let longest = 0;
  let run = 0;
  let previous = "";
  for (const day of unique) {
    if (previous) {
      const next = addUtcDays(new Date(`${previous}T00:00:00.000Z`), 1);
      run = utcDayKey(next) === day ? run + 1 : 1;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    previous = day;
  }
  return longest;
}

export function activityLevel(count: number) {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  return 4;
}

export function demoContributionHistory(today: Date) {
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const dayCounts: Record<string, number> = {};
  for (let offset = 364; offset >= 0; offset -= 1) {
    const date = addUtcDays(end, -offset);
    const weekday = date.getUTCDay();
    const wave = (offset * 13 + weekday * 7) % 11;
    let count = 0;
    if (offset <= 11) count = offset % 4 === 0 ? 5 : 2 + (offset % 3);
    else if (weekday === 0 || weekday === 6) count = wave > 8 ? 1 : 0;
    else if (wave > 3) count = wave > 9 ? 5 : wave > 7 ? 3 : wave > 5 ? 2 : 1;
    if (count > 0) dayCounts[utcDayKey(date)] = count;
  }
  return dayCounts;
}
