export interface JudgeCase {
  input: string;
  output: string;
  hidden?: boolean;
}

export interface JudgeResult {
  id: number;
  input: string;
  expected: string;
  actual: string;
  status: "Passed" | "Failed";
}

export interface JudgeReport {
  stats: { passed: number; total: number; runtime_ms: number };
  results: JudgeResult[];
}

function normalize(value: string) {
  return value.replace(/\r\n/g, "\n").trim();
}

function lastNonEmptyLine(value: string) {
  const lines = normalize(value)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return lines[lines.length - 1] ?? "";
}

export function outputsEqual(expectedRaw: string, actualRaw: string) {
  const expected = normalize(expectedRaw);
  const actual = normalize(actualRaw);
  if (!expected) return false;
  if (expected === actual) return true;
  if (!expected.includes("\n") && actual.includes("\n") && expected === lastNonEmptyLine(actual)) return true;
  if (expected.replace(/\s+/g, " ") === actual.replace(/\s+/g, " ")) return true;
  const expectedNumber = Number(expected);
  const actualNumber = Number(actual);
  if (Number.isFinite(expectedNumber) && Number.isFinite(actualNumber)) {
    return Math.abs(expectedNumber - actualNumber) < 1e-9;
  }
  return false;
}

export function reportFromOutputs(cases: JudgeCase[], actuals: string[], runtimeMs: number): JudgeReport {
  const results = cases.map((entry, index) => {
    const actual = actuals[index] ?? "";
    return {
      id: index,
      input: entry.input,
      expected: entry.output,
      actual,
      status: outputsEqual(entry.output, actual) ? ("Passed" as const) : ("Failed" as const),
    };
  });
  return {
    stats: {
      passed: results.filter((entry) => entry.status === "Passed").length,
      total: results.length,
      runtime_ms: runtimeMs,
    },
    results,
  };
}
