import { useEffect, useMemo, useRef, useState } from "react";

import {
  activityLevel,
  contributionWeeks,
  currentStreak,
  longestStreak,
  utcDayKey,
} from "@/lib/student-badges";

const weekdays = ["", "Mon", "", "Wed", "", "Fri", ""];
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const levelClass = [
  "bg-secondary",
  "bg-brand-green/35",
  "bg-brand-green/55",
  "bg-brand-green/80",
  "bg-brand-green",
] as const;

function monthLabels(weeks: Date[][], today: Date) {
  const labels = weeks.map((week, index) => {
    const monthStart = week.find((date) => date.getUTCDate() === 1 && date <= today);
    if (monthStart) return monthNames[monthStart.getUTCMonth()] ?? "";
    const first = week[0];
    if (index === 0 && first) return monthNames[first.getUTCMonth()] ?? "";
    return "";
  });
  const nextLabeled = labels.findIndex((label, index) => index > 0 && label);
  if (labels[0] && nextLabeled > 0 && nextLabeled < 3) labels[0] = "";
  return labels;
}

export function StreakCalendar({
  activeDays,
  dayCounts = {},
}: {
  activeDays: string[];
  dayCounts?: Record<string, number>;
}) {
  const [today, setToday] = useState<Date | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  const weeks = useMemo(() => (today ? contributionWeeks(today) : []), [today]);
  const labels = useMemo(() => (today ? monthLabels(weeks, today) : []), [today, weeks]);
  const todayKey = today ? utcDayKey(today) : "";
  const counts = useMemo(() => {
    const next = { ...dayCounts };
    for (const day of activeDays) {
      if (!(day in next)) next[day] = 1;
    }
    return next;
  }, [activeDays, dayCounts]);
  const yearDays = weeks.flat().filter((date) => today && date <= today);
  const contributions = yearDays.filter((date) => (counts[utcDayKey(date)] ?? 0) > 0).length;
  const current = today ? currentStreak(activeDays, todayKey) : 0;
  const longest = longestStreak(activeDays);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    const frame = window.requestAnimationFrame(() => {
      node.scrollLeft = node.scrollWidth;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [weeks]);

  if (!today) {
    return <div className="h-36 rounded-xl bg-secondary" aria-hidden="true" />;
  }

  return (
    <div className="min-w-0">
      <div className="mb-3 grid gap-3 sm:grid-cols-3">
        <StreakStat label="Current streak" value={`${current} day${current === 1 ? "" : "s"}`} />
        <StreakStat label="Longest streak" value={`${longest} day${longest === 1 ? "" : "s"}`} />
        <StreakStat label="Learning days" value={String(contributions)} />
      </div>
      <p className="mb-3 text-sm text-muted-foreground">
        {contributions} learning {contributions === 1 ? "day" : "days"} in the last year
      </p>
      <div ref={scrollerRef} className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-max gap-1">
          <div className="sticky left-0 z-10 min-w-8 bg-card pr-2 text-[10px] leading-[11px] text-muted-foreground">
            <div className="mb-1 h-4" />
            <div className="flex flex-col gap-[3px]">
              {weekdays.map((label, index) => (
                <span key={`${label}-${index}`} className="flex h-[11px] items-center">
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 flex h-4 gap-[3px] text-[10px] text-muted-foreground">
              {weeks.map((week, index) => {
                const first = week[0];
                return (
                  <span key={utcDayKey(first ?? today)} className="w-[11px] shrink-0 overflow-visible whitespace-nowrap">
                    {labels[index]}
                  </span>
                );
              })}
            </div>
            <div className="flex gap-[3px]" role="img" aria-label="Learning activity over the last year">
              {weeks.map((week) => (
                <div key={utcDayKey(week[0] ?? today)} className="flex flex-col gap-[3px]">
                  {week.map((date) => {
                    const key = utcDayKey(date);
                    const future = date > today;
                    const count = counts[key] ?? 0;
                    const level = activityLevel(count);
                    if (future) {
                      return <span key={key} className="size-[11px]" />;
                    }
                    return (
                      <span
                        key={key}
                        title={`${count} learning ${count === 1 ? "activity" : "activities"} on ${key}`}
                        className={`size-[11px] rounded-[2px] ${levelClass[level] ?? "bg-secondary"}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
        <span>Less</span>
        {levelClass.map((tone) => (
          <span key={tone} className={`size-[11px] rounded-[2px] ${tone}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

function StreakStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-display text-lg font-bold text-navy">{value}</p>
    </div>
  );
}
