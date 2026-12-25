import { reportFromOutputs, type JudgeCase, type JudgeReport } from "@/lib/code-judge";
import type { CodingLanguage } from "@/lib/lms-store";

interface PyodideRuntime {
  runPython: (code: string) => unknown;
  globals: {
    get: (name: string) => unknown;
    set: (name: string, value: unknown) => void;
  };
}

let pyodidePromise: Promise<PyodideRuntime> | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPyodideLoader(value: unknown): value is (options: { indexURL: string }) => Promise<unknown> {
  return typeof value === "function";
}

const pyodideModuleUrl = "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.mjs";

async function loadPyodideRuntime() {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = import(/* @vite-ignore */ pyodideModuleUrl).then(
    async (loaded: unknown) => {
      const loader = isRecord(loaded) ? loaded["loadPyodide"] : undefined;
      if (!isPyodideLoader(loader)) {
        pyodidePromise = null;
        throw new Error("Python runner failed to start.");
      }
      const runtime: unknown = await loader({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/" });
      if (!isPyodideRuntime(runtime)) {
        pyodidePromise = null;
        throw new Error("Python runner failed to start.");
      }
      return runtime;
    },
    (error: unknown) => {
      pyodidePromise = null;
      throw error instanceof Error ? error : new Error("Could not load the Python runner.");
    },
  );
  return pyodidePromise;
}

function isPyodideRuntime(value: unknown): value is PyodideRuntime {
  if (!isRecord(value)) return false;
  return typeof value["runPython"] === "function" && isRecord(value["globals"]);
}

function parseInput(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    return JSON.parse(trimmed);
  } catch {
    const parts = trimmed.split(/\s+/);
    if (parts.every((part) => part !== "" && Number.isFinite(Number(part)))) {
      return parts.length === 1 ? Number(parts[0]) : parts.map((part) => Number(part));
    }
    return trimmed;
  }
}

function isSolve(value: unknown): value is (input: unknown) => unknown {
  return typeof value === "function";
}

async function runPython(code: string, cases: JudgeCase[]) {
  const pyodide = await loadPyodideRuntime();
  pyodide.runPython(code);
  const solve = pyodide.globals.get("solve");
  if (!isSolve(solve)) throw new Error("Define solve(x) and return the result.");
  return cases.map((entry) => String(solve(parseInput(entry.input))));
}

async function runJavaScript(code: string, cases: JudgeCase[]) {
  const source = `${code}\nexport { solve };`;
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  try {
    const loaded: unknown = await import(/* @vite-ignore */ url);
    const solve = isRecord(loaded) ? loaded["solve"] : undefined;
    if (!isSolve(solve)) throw new Error("Define solve(x) and return the result.");
    return cases.map((entry) => String(solve(parseInput(entry.input))));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function runCode(language: CodingLanguage, code: string, cases: JudgeCase[]): Promise<JudgeReport> {
  const started = Date.now();
  if (language === "python") {
    const actuals = await runPython(code, cases);
    return reportFromOutputs(cases, actuals, Date.now() - started);
  }
  if (language === "javascript") {
    const actuals = await runJavaScript(code, cases);
    return reportFromOutputs(cases, actuals, Date.now() - started);
  }
  throw new Error("Java and C++ runs need the server compiler. Use Python or JavaScript in this workspace.");
}
