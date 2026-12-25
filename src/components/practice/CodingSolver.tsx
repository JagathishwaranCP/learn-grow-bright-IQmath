import { useEffect, useState } from "react";
import { toast } from "sonner";

import { LimitDialog } from "@/components/app/LimitDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useActivity } from "@/lib/activity";
import { useCatalog } from "@/lib/catalog-context";

export function CodingSolver({ slug, title }: { slug: string; title: string }) {
  const { content, ready } = useCatalog();
  const problem = content.coding[slug];
  const { consume } = useActivity();
  const [code, setCode] = useState(problem?.starter ?? "");
  const [output, setOutput] = useState("");
  const [limitOpen, setLimitOpen] = useState(false);
  const [language, setLanguage] = useState("javascript");

  useEffect(() => {
    if (problem) setCode(problem.starter);
  }, [problem]);

  if (!ready) return <p className="container-page py-8">Loading problem…</p>;
  if (!problem) return <p className="container-page py-8">Problem not found.</p>;

  const run = (submit: boolean) => {
    if (language !== "javascript") {
      toast.error("Connect Judge0 to run Python, Java or C++. JavaScript can run in this demo.");
      return;
    }
    if (submit && !consume("codingProblemsPerMonth", slug)) {
      setLimitOpen(true);
      return;
    }
    const sample = problem.samples[0];
    if (!sample) return;
    void runJavaScript(code, sample.input).then(
      (result) => {
        setOutput(result);
        if (submit) {
          toast.success(result === sample.output ? "Sample accepted" : "Sample did not match");
        }
      },
      (error: unknown) => {
        setOutput(error instanceof Error ? error.message : "Runtime error");
      },
    );
  };

  return (
    <div className="container-page py-3">
      <h1 className="font-display text-2xl font-bold text-navy">{title}</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">{problem.prompt}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <select
          className="h-11 rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
        </select>
        <Button type="button" variant="outline" onClick={() => setCode(problem.starter)}>
          Reset
        </Button>
        <Button type="button" variant="outline" onClick={() => toast.message(problem.hint)}>
          Show hint
        </Button>
        <Button type="button" variant="outline" onClick={() => setCode(problem.solution)}>
          View solution
        </Button>
      </div>
      <Textarea className="mt-4 min-h-64 font-mono text-base lg:text-sm" value={code} onChange={(event) => setCode(event.target.value)} />
      <div className="mt-3 flex gap-2">
        <Button type="button" variant="outline" onClick={() => run(false)}>
          Run code
        </Button>
        <Button type="button" onClick={() => run(true)}>
          Submit
        </Button>
      </div>
      {output ? <pre className="mt-4 overflow-x-auto rounded-xl bg-secondary p-3 text-sm whitespace-pre-wrap">{output}</pre> : null}
      <LimitDialog open={limitOpen} onOpenChange={setLimitOpen} />
    </div>
  );
}

function runJavaScript(code: string, input: string) {
  return new Promise<string>((resolve, reject) => {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.style.display = "none";
    const timeout = window.setTimeout(() => {
      iframe.remove();
      reject(new Error("Timed out"));
    }, 1500);
    const onMessage = (event: MessageEvent<unknown>) => {
      if (event.source !== iframe.contentWindow) return;
      window.clearTimeout(timeout);
      window.removeEventListener("message", onMessage);
      iframe.remove();
      const data = event.data;
      if (typeof data === "object" && data !== null && "error" in data && typeof data.error === "string") {
        reject(new Error(data.error));
        return;
      }
      if (typeof data === "object" && data !== null && "result" in data) {
        resolve(String(data["result"]).trim());
        return;
      }
      reject(new Error("No result"));
    };
    window.addEventListener("message", onMessage);
    iframe.srcdoc = `<script>
      try {
        ${code}
        const result = solve(${JSON.stringify(input)});
        parent.postMessage({ result: String(result) }, "*");
      } catch (error) {
        parent.postMessage({ error: error instanceof Error ? error.message : "Runtime error" }, "*");
      }
    </script>`;
    document.body.appendChild(iframe);
  });
}
