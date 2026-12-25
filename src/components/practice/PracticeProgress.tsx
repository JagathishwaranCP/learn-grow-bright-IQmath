import { Circle } from "lucide-react";
import { useMemo, useState } from "react";

import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import type { TestResult } from "@/lib/activity";
import type { HiringSkill } from "@/lib/hiring-data";
import { scorePercent } from "@/lib/hiring-progress";

function attemptedParts(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { day: value, time: "" };
  return {
    day: date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    time: date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
  };
}

export function PracticeProgress({
  testResults,
  interviewResults,
  skills,
  learnHref,
  defaultTab = "tests",
}: {
  testResults: TestResult[];
  interviewResults: TestResult[];
  skills: HiringSkill[];
  learnHref: (href: string) => string;
  defaultTab?: "tests" | "interviews";
}) {
  const [tab, setTab] = useState<"tests" | "interviews">(defaultTab);
  const [difficulty, setDifficulty] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const rows = tab === "tests" ? testResults : interviewResults;
  const filtered = useMemo(
    () =>
      rows
        .filter((row) => difficulty === "all" || (row.difficulty ?? "Beginner") === difficulty)
        .toSorted((left, right) => Date.parse(right.at) - Date.parse(left.at)),
    [difficulty, rows],
  );
  const open = filtered.find((row) => row.id === openId) ?? rows.find((row) => row.id === openId);

  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl font-extrabold text-navy">My Progress</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                className={`min-h-11 rounded-full px-3 py-2 text-sm ${tab === "tests" ? "bg-primary text-primary-foreground" : "bg-muted text-navy"}`}
                onClick={() => setTab("tests")}
              >
                Mock Tests
              </button>
              <button
                type="button"
                className={`min-h-11 rounded-full px-3 py-2 text-sm ${tab === "interviews" ? "bg-primary text-primary-foreground" : "bg-muted text-navy"}`}
                onClick={() => setTab("interviews")}
              >
                Mock Interviews
              </button>
            </div>
            <label className="text-sm text-muted-foreground">
              Difficulty
              <select
                className="ml-2 h-11 rounded-full border border-input bg-card px-3 text-base text-navy lg:h-9 lg:text-sm"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
              >
                <option value="all">All</option>
                <option value="Beginner">Beginner</option>
                <option value="Basic">Basic</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </label>
          </div>
          {filtered.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No sample attempts in this view yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-muted-foreground">
                  <tr>
                    <th className="px-2 py-2 font-medium">Attempted</th>
                    <th className="px-2 py-2 font-medium">Difficulty</th>
                    <th className="px-2 py-2 font-medium">Score</th>
                    <th className="px-2 py-2 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => {
                    const attempted = attemptedParts(row.at);
                    return (
                      <tr key={row.id} className="border-t border-border">
                        <td className="px-2 py-3 text-navy">
                          <span className="block">{attempted.day}</span>
                          <span className="block text-muted-foreground">{attempted.time}</span>
                        </td>
                        <td className="px-2 py-3 text-brand-green-ink">{row.difficulty ?? "Beginner"}</td>
                        <td className="px-2 py-3 text-navy">{scorePercent(row)}%</td>
                        <td className="px-2 py-3">
                          <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => setOpenId(row.id)}>
                            View Report
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {open ? (
            <div className="mt-4 rounded-2xl border border-border bg-primary-soft p-4">
              <p className="font-semibold text-navy">{open.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Sample report: {open.score}/{open.total} · {scorePercent(open)}% · {attemptedParts(open.at).day}{" "}
                {attemptedParts(open.at).time}
              </p>
              <Button type="button" variant="ghost" className="mt-2" onClick={() => setOpenId(null)}>
                Close report
              </Button>
            </div>
          ) : null}
        </div>
        <aside className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <h3 className="font-semibold text-navy">Skills to Improve</h3>
          <ul className="mt-3 space-y-3">
            {skills.map((skill) => (
              <li key={skill.title} className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm text-navy">
                  <Circle className="size-3 text-muted-foreground" aria-hidden="true" />
                  {skill.title}
                </p>
                <AppLink
                  href={learnHref(skill.href)}
                  className="rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-navy hover:bg-accent"
                >
                  Quick Learn
                </AppLink>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
