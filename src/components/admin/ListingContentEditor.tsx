import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CourseLessonsEditor } from "@/components/admin/CourseLessonsEditor";
import { useCatalog } from "@/lib/catalog-context";
import type { CatalogItem } from "@/lib/catalog";
import type { ChoiceQuestion } from "@/lib/questions";

function blankQuestion(topic: string, index: number): ChoiceQuestion {
  return {
    id: `${topic}-q${index}`,
    prompt: "",
    options: ["", "", "", ""],
    answer: 0,
    hint: "",
    solution: "",
    topic,
    difficulty: "Easy",
  };
}

function isDifficulty(value: string): value is ChoiceQuestion["difficulty"] {
  return value === "Easy" || value === "Medium" || value === "Hard";
}

export function ListingContentEditor({ item }: { item: CatalogItem }) {
  const { ready } = useCatalog();
  if (!ready) {
    return <p className="text-sm text-muted-foreground">Loading saved content…</p>;
  }
  if (item.kind === "course") return <CourseLessonsEditor slug={item.slug} />;
  if (item.kind === "skill-topic" || item.kind === "hiring-track") {
    return <QuestionBankEditor slug={item.slug} topic={item.slug} kind="skills" />;
  }
  if (item.kind === "mock-test") {
    return <QuestionBankEditor slug={item.slug} topic={item.slug} kind="tests" />;
  }
  if (item.kind === "coding") return <CodingEditor slug={item.slug} />;
  if (item.kind === "article") return <ArticleEditor slug={item.slug} />;
  return (
    <p className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
      This section uses the listing details above. Course lessons, practice questions, coding problems and article
      bodies appear here when the listing kind needs them.
    </p>
  );
}

function QuestionBankEditor({
  slug,
  topic,
  kind,
}: {
  slug: string;
  topic: string;
  kind: "skills" | "tests";
}) {
  const { content, contentOverrides, saveContent } = useCatalog();
  const initialQuestions = kind === "skills" ? (content.skills[slug] ?? []) : (content.tests[slug]?.questions ?? []);
  const [minutes, setMinutes] = useState(String(content.tests[slug]?.minutes ?? 10));
  const [questions, setQuestions] = useState<ChoiceQuestion[]>(
    initialQuestions.length > 0 ? initialQuestions : [blankQuestion(topic, 1)],
  );

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-semibold text-navy">{kind === "tests" ? "Mock test content" : "Question bank"}</h2>
      {kind === "tests" ? (
        <Input value={minutes} onChange={(event) => setMinutes(event.target.value)} placeholder="Minutes" />
      ) : null}
      {questions.map((question, index) => (
        <div key={question.id} className="space-y-2 rounded-xl border border-border p-3">
          <Textarea
            value={question.prompt}
            onChange={(event) =>
              setQuestions((current) =>
                current.map((entry, entryIndex) =>
                  entryIndex === index ? { ...entry, prompt: event.target.value } : entry,
                ),
              )
            }
            placeholder="Question"
          />
          {question.options.map((option, optionIndex) => (
            <Input
              key={`${question.id}-${optionIndex}`}
              value={option}
              onChange={(event) =>
                setQuestions((current) =>
                  current.map((entry, entryIndex) =>
                    entryIndex === index
                      ? {
                          ...entry,
                          options: entry.options.map((value, valueIndex) =>
                            valueIndex === optionIndex ? event.target.value : value,
                          ),
                        }
                      : entry,
                  ),
                )
              }
              placeholder={`Option ${optionIndex + 1}`}
            />
          ))}
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              value={String(question.answer)}
              onChange={(event) =>
                setQuestions((current) =>
                  current.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, answer: Number(event.target.value) || 0 } : entry,
                  ),
                )
              }
              placeholder="Correct option index, starting at 0"
            />
            <select
              className="h-9 rounded-md border border-input px-2 text-sm"
              value={question.difficulty}
              onChange={(event) => {
                if (!isDifficulty(event.target.value)) return;
                const difficulty = event.target.value;
                setQuestions((current) =>
                  current.map((entry, entryIndex) => (entryIndex === index ? { ...entry, difficulty } : entry)),
                );
              }}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <Input
            value={question.hint}
            onChange={(event) =>
              setQuestions((current) =>
                current.map((entry, entryIndex) =>
                  entryIndex === index ? { ...entry, hint: event.target.value } : entry,
                ),
              )
            }
            placeholder="Hint"
          />
          <Textarea
            value={question.solution}
            onChange={(event) =>
              setQuestions((current) =>
                current.map((entry, entryIndex) =>
                  entryIndex === index ? { ...entry, solution: event.target.value } : entry,
                ),
              )
            }
            placeholder="Solution"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setQuestions((current) => current.filter((_, entryIndex) => entryIndex !== index))}
          >
            Remove question
          </Button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setQuestions((current) => [...current, blankQuestion(topic, current.length + 1)])}
        >
          Add question
        </Button>
        <Button
          type="button"
          onClick={() => {
            const cleaned = questions.filter((question) => question.prompt.trim());
            if (kind === "skills") {
              saveContent({ ...contentOverrides, skills: { ...contentOverrides.skills, [slug]: cleaned } });
            } else {
              saveContent({
                ...contentOverrides,
                tests: {
                  ...contentOverrides.tests,
                  [slug]: { minutes: Number(minutes) || 10, questions: cleaned },
                },
              });
            }
            toast.success("Practice content saved.");
          }}
        >
          Save content
        </Button>
      </div>
    </div>
  );
}

function CodingEditor({ slug }: { slug: string }) {
  const { content, contentOverrides, saveContent } = useCatalog();
  const current = content.coding[slug];
  const [prompt, setPrompt] = useState(current?.prompt ?? "");
  const [starter, setStarter] = useState(current?.starter ?? "function solve(input) {\n  return '';\n}\n");
  const [hint, setHint] = useState(current?.hint ?? "");
  const [solution, setSolution] = useState(current?.solution ?? "");
  const [sampleIn, setSampleIn] = useState(current?.samples[0]?.input ?? "");
  const [sampleOut, setSampleOut] = useState(current?.samples[0]?.output ?? "");

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-semibold text-navy">Coding problem</h2>
      <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Prompt" />
      <Textarea value={starter} onChange={(event) => setStarter(event.target.value)} placeholder="Starter code" />
      <Input value={hint} onChange={(event) => setHint(event.target.value)} placeholder="Hint" />
      <Textarea value={solution} onChange={(event) => setSolution(event.target.value)} placeholder="Solution" />
      <Textarea value={sampleIn} onChange={(event) => setSampleIn(event.target.value)} placeholder="Sample input" />
      <Input value={sampleOut} onChange={(event) => setSampleOut(event.target.value)} placeholder="Sample output" />
      <Button
        type="button"
        onClick={() => {
          saveContent({
            ...contentOverrides,
            coding: {
              ...contentOverrides.coding,
              [slug]: {
                prompt,
                starter,
                hint,
                solution,
                samples: sampleIn || sampleOut ? [{ input: sampleIn, output: sampleOut }] : [],
              },
            },
          });
          toast.success("Coding problem saved.");
        }}
      >
        Save problem
      </Button>
    </div>
  );
}

function ArticleEditor({ slug }: { slug: string }) {
  const { content, contentOverrides, saveContent } = useCatalog();
  const current = content.articles[slug];
  const [free, setFree] = useState(current?.free ?? "");
  const [full, setFull] = useState(current?.full ?? "");

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-semibold text-navy">Article body</h2>
      <Textarea value={free} onChange={(event) => setFree(event.target.value)} placeholder="Free preview" />
      <Textarea value={full} onChange={(event) => setFull(event.target.value)} placeholder="Full article" />
      <Button
        type="button"
        onClick={() => {
          saveContent({
            ...contentOverrides,
            articles: { ...contentOverrides.articles, [slug]: { free, full } },
          });
          toast.success("Article saved.");
        }}
      >
        Save article
      </Button>
    </div>
  );
}
