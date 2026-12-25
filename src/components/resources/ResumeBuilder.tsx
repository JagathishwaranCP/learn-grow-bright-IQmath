import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { LimitDialog } from "@/components/app/LimitDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useActivity, type ResumeDoc } from "@/lib/activity";
import { loginPath } from "@/lib/auth-path";
import { useCatalog } from "@/lib/catalog-context";
import { usePushPath } from "@/lib/nav";
import { hasPaidPlan } from "@/lib/plans";
import { useSession } from "@/lib/session";

const blank = (template: string): ResumeDoc => ({
  id: "resume-1",
  template,
  name: "",
  email: "",
  phone: "",
  education: "",
  experience: "",
  projects: "",
  skills: "",
});

export function ResumeBuilder({
  initialTemplate = "",
  embedded = false,
}: {
  initialTemplate?: string;
  embedded?: boolean;
}) {
  const { user } = useSession();
  const pushPath = usePushPath();
  const { state, saveResume } = useActivity();
  const { items } = useCatalog();
  const templates = items.filter((item) => item.kind === "resume-template");
  const [doc, setDoc] = useState<ResumeDoc>(state.resumes[0] ?? blank(initialTemplate || "classic-student"));

  useEffect(() => {
    if (!initialTemplate) return;
    setDoc((current) => ({ ...current, template: initialTemplate }));
  }, [initialTemplate]);
  const [limitOpen, setLimitOpen] = useState(false);
  const selected = templates.find((item) => item.slug === doc.template);

  const preview = useMemo(() => doc, [doc]);

  return (
    <div className={embedded ? "grid gap-6 lg:grid-cols-2" : "container-page grid gap-6 py-8 lg:grid-cols-2"}>
      <div>
        {embedded ? null : <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">Resume Builder</h1>}
        <p className="mt-2 text-sm text-muted-foreground">
          Free plan includes 2 basic templates and 1 resume. Premium templates need Pro in this demo.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {templates.map((template) => (
            <Button
              key={template.id}
              type="button"
              variant={doc.template === template.slug ? "default" : "outline"}
              onClick={() => {
                if (template.premium && !hasPaidPlan(user?.plan)) {
                  setLimitOpen(true);
                  return;
                }
                setDoc((current) => ({ ...current, template: template.slug }));
              }}
            >
              {template.title}
            </Button>
          ))}
        </div>
        <div className="mt-4 grid gap-3">
          <Input placeholder="Full name" value={doc.name} onChange={(event) => setDoc({ ...doc, name: event.target.value })} />
          <Input placeholder="Email" value={doc.email} onChange={(event) => setDoc({ ...doc, email: event.target.value })} />
          <Input placeholder="Phone" value={doc.phone} onChange={(event) => setDoc({ ...doc, phone: event.target.value })} />
          <Textarea placeholder="Education" value={doc.education} onChange={(event) => setDoc({ ...doc, education: event.target.value })} />
          <Textarea placeholder="Experience" value={doc.experience} onChange={(event) => setDoc({ ...doc, experience: event.target.value })} />
          <Textarea placeholder="Projects" value={doc.projects} onChange={(event) => setDoc({ ...doc, projects: event.target.value })} />
          <Textarea placeholder="Skills" value={doc.skills} onChange={(event) => setDoc({ ...doc, skills: event.target.value })} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => {
              if (!user) {
                toast.error("Sign in to save a resume.");
                pushPath(loginPath("/dashboard/catalog/resources/resume"));
                return;
              }
              if (state.resumes.length >= 1 && !hasPaidPlan(user.plan) && !state.resumes.some((entry) => entry.id === doc.id)) {
                setLimitOpen(true);
                return;
              }
              saveResume({
                ...doc,
                name: doc.name || user.name,
                email: doc.email || user.email,
              });
              toast.success("Resume saved");
            }}
          >
            Save
          </Button>
          <Button type="button" variant="outline" onClick={() => window.print()}>
            Download PDF
          </Button>
        </div>
      </div>
      <article className="rounded-2xl border border-border bg-card p-6 shadow-soft print:shadow-none">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{selected?.title}</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-navy">{preview.name || "Your name"}</h2>
        <p className="text-sm text-muted-foreground">
          {preview.email} {preview.phone}
        </p>
        <h3 className="mt-4 font-semibold">Education</h3>
        <p className="whitespace-pre-wrap text-sm">{preview.education || "Add education"}</p>
        <h3 className="mt-4 font-semibold">Experience</h3>
        <p className="whitespace-pre-wrap text-sm">{preview.experience || "Add experience"}</p>
        <h3 className="mt-4 font-semibold">Projects</h3>
        <p className="whitespace-pre-wrap text-sm">{preview.projects || "Add projects"}</p>
        <h3 className="mt-4 font-semibold">Skills</h3>
        <p className="whitespace-pre-wrap text-sm">{preview.skills || "Add skills"}</p>
      </article>
      <LimitDialog open={limitOpen} onOpenChange={setLimitOpen} />
    </div>
  );
}
