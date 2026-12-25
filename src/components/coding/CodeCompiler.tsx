import { useState } from "react";
import { toast } from "sonner";

import { CodeEditor } from "@/components/coding/CodeEditor";
import { Button } from "@/components/ui/button";
import { publicTestCases } from "@/lib/lms-store";
import { runCode } from "@/lib/code-runner";
import { monacoLanguage, starterFor } from "@/lib/code-templates";
import type { CodeTestProblem } from "@/lib/content-store";
import { isCodingLanguage, type CodingLanguage } from "@/lib/lms-store";

export function CodeCompiler({
  problems,
  lockedLanguage,
  hideHidden = false,
  onAccepted,
}: {
  problems: CodeTestProblem[];
  lockedLanguage?: CodingLanguage;
  hideHidden?: boolean;
  onAccepted?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [language, setLanguage] = useState<CodingLanguage>(lockedLanguage ?? "python");
  const problem = problems[index];
  const [code, setCode] = useState(starterFor(lockedLanguage ?? "python"));
  const [output, setOutput] = useState("");
  const [runPassed, setRunPassed] = useState(false);
  const [pending, setPending] = useState(false);

  if (problems.length === 0) {
    return (
      <p className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
        No coding problems found. (Instructor: Please edit and re-save this item in Course Builder).
      </p>
    );
  }

  if (!problem) return null;
  const visible = hideHidden ? publicTestCases(problem.testCases) : problem.testCases;

  const execute = (submit: boolean) => {
    setPending(true);
    const cases = submit ? problem.testCases : visible;
    void runCode(language, code, cases).then(
      (report) => {
        setPending(false);
        const passed = report.stats.passed === report.stats.total && report.stats.total > 0;
        setOutput(
          report.results
            .map((entry) => `${entry.status}: input ${entry.input} → ${entry.actual || "(empty)"}`)
            .join("\n"),
        );
        if (!submit) setRunPassed(passed);
        if (submit && passed) {
          toast.success("Accepted");
          onAccepted?.();
        }
        if (submit && !passed) toast.error("Wrong Answer");
      },
      (error: unknown) => {
        setPending(false);
        setRunPassed(false);
        setOutput(error instanceof Error ? error.message : "Runtime error");
      },
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {problems.map((entry, problemIndex) => (
          <Button
            key={`${entry.title}-${problemIndex}`}
            type="button"
            variant={problemIndex === index ? "default" : "outline"}
            onClick={() => {
              setIndex(problemIndex);
              setRunPassed(false);
              setOutput("");
            }}
          >
            {entry.title}
          </Button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">{problem.difficulty}</p>
          <h3 className="mt-1 font-display text-xl font-bold text-navy">{problem.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{problem.description}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {visible.map((entry, caseIndex) => (
              <li key={`${entry.input}-${caseIndex}`} className="rounded-xl border border-border p-3">
                <p>Input: {entry.input}</p>
                <p>Output: {entry.output}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          {lockedLanguage ? (
            <p className="text-sm text-muted-foreground">Language: {lockedLanguage}</p>
          ) : (
            <select
              className="h-11 rounded-md border border-input px-2 text-sm"
              value={language}
              onChange={(event) => {
                if (!isCodingLanguage(event.target.value)) return;
                setLanguage(event.target.value);
                setCode(starterFor(event.target.value));
                setRunPassed(false);
              }}
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          )}
          <p className="text-xs text-muted-foreground">Use return, do not use input().</p>
          <CodeEditor
            language={monacoLanguage(language)}
            value={code}
            onChange={(next) => {
              setCode(next);
              setRunPassed(false);
            }}
          />
          <pre className="min-h-20 rounded-xl bg-navy p-3 text-xs text-navy-foreground">{output || "Output"}</pre>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={pending} onClick={() => execute(false)}>
              Run Code
            </Button>
            <Button type="button" disabled={pending || !runPassed} onClick={() => execute(true)}>
              Submit
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
