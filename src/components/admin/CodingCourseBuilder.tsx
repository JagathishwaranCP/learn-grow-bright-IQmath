import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { isChallengeDifficulty, readLms, writeLms, type CodingChallenge } from "@/lib/lms-store";
import type { ChallengeDifficulty, CodeTestCase } from "@/lib/content-store";

function parseCases(raw: string): CodeTestCase[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => {
      const hidden = line.startsWith("hidden|");
      const body = hidden ? line.slice(7) : line;
      const [input, ...rest] = body.split("|");
      const output = rest.join("|").trim();
      return input?.trim() && output ? [{ input: input.trim(), output, hidden }] : [];
    });
}

function casesToText(cases: CodeTestCase[]) {
  return cases.map((entry) => `${entry.hidden ? "hidden|" : ""}${entry.input}|${entry.output}`).join("\n");
}

export function CodingCourseBuilder({ courseId }: { courseId: string }) {
  const [lms, setLms] = useState(readLms);
  const [tab, setTab] = useState<ChallengeDifficulty>("Easy");
  const [editing, setEditing] = useState<CodingChallenge | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cases, setCases] = useState("");
  const items = lms.challenges.filter((entry) => entry.courseId === courseId && entry.difficulty === tab);

  const save = () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Title and description are required.");
      return;
    }
    const next = readLms();
    const challenge: CodingChallenge = {
      id: editing?.id ?? crypto.randomUUID(),
      courseId,
      title: title.trim(),
      description: description.trim(),
      difficulty: tab,
      testCases: parseCases(cases),
    };
    next.challenges = editing
      ? next.challenges.map((entry) => (entry.id === editing.id ? challenge : entry))
      : [...next.challenges, challenge];
    writeLms(next);
    setLms(readLms());
    setEditing(null);
    setTitle("");
    setDescription("");
    setCases("");
    toast.success("Problem saved.");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["Easy", "Medium", "Hard"] as const).map((entry) => (
          <Button key={entry} type="button" variant={tab === entry ? "default" : "outline"} onClick={() => setTab(entry)}>
            {entry}
          </Button>
        ))}
      </div>
      <ul className="space-y-2">
        {items.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3">
            <button
              type="button"
              className="text-left font-medium text-navy"
              onClick={() => {
                setEditing(entry);
                setTitle(entry.title);
                setDescription(entry.description);
                setCases(casesToText(entry.testCases));
                if (isChallengeDifficulty(entry.difficulty)) setTab(entry.difficulty);
              }}
            >
              {entry.title}
            </button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const next = readLms();
                next.challenges = next.challenges.filter((challenge) => challenge.id !== entry.id);
                next.solves = next.solves.filter((solve) => solve.challengeId !== entry.id);
                writeLms(next);
                setLms(readLms());
              }}
            >
              Delete
            </Button>
          </li>
        ))}
      </ul>
      <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
        <h2 className="font-semibold text-navy">{editing ? "Edit problem" : "Add problem"}</h2>
        <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title" />
        <Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description" />
        <Textarea
          value={cases}
          onChange={(event) => setCases(event.target.value)}
          placeholder="One case per line: input|output or hidden|input|output"
        />
        <Button type="button" onClick={save}>
          Save problem
        </Button>
      </div>
    </div>
  );
}
