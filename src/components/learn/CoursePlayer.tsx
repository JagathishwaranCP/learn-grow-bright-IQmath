import { Check, CirclePlay, FileText } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { AppLink } from "@/components/common/AppLink";
import { CodeCompiler } from "@/components/coding/CodeCompiler";
import { DelayedVideoPlayer } from "@/components/learn/DelayedVideoPlayer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { useActivity } from "@/lib/activity";
import { useCatalog } from "@/lib/catalog-context";
import { lessonsForCourse } from "@/lib/course-lessons";
import type { CourseLesson } from "@/lib/content-store";
import { CertificateClaim } from "@/components/learn/CertificateClaim";
import { readExtras, writeExtras } from "@/lib/lms-extras";
import { useSession } from "@/lib/session";
import { youtubeIdFromUrl } from "@/lib/video-url";

export function CoursePlayer({ courseId, slug, title }: { courseId: string; slug: string; title: string }) {
  const { state, completeLesson } = useActivity();
  const { user } = useSession();
  const { content, ready } = useCatalog();
  const [assignmentLink, setAssignmentLink] = useState("");
  const lessons = useMemo(() => lessonsForCourse(slug, content.courses), [content.courses, slug]);
  const [index, setIndex] = useState(0);
  const [openModules, setOpenModules] = useState<string[]>([]);
  const lesson = lessons[index] ?? lessons[0];
  const done = state.completedLessons[courseId] ?? [];
  const completedCount = done.filter((id) => lessons.some((entry) => entry.id === id)).length;
  const percent = lessons.length === 0 ? 0 : Math.round((completedCount / lessons.length) * 100);
  const modules = useMemo(() => groupLessons(lessons), [lessons]);

  useEffect(() => {
    setOpenModules((current) => {
      const titles = modules.map((entry) => entry.title);
      if (current.length === titles.length && current.every((title, index) => title === titles[index])) {
        return current;
      }
      return titles;
    });
  }, [modules]);

  useEffect(() => {
    const ids = lessons
      .filter((entry) => entry.type === "video")
      .map((entry) => youtubeIdFromUrl(entry.url))
      .filter((id): id is string => Boolean(id))
      .slice(0, 4);
    for (const id of ids) {
      const href = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      if (document.querySelector(`link[href="${href}"]`)) continue;
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.as = "image";
      link.href = href;
      document.head.appendChild(link);
    }
  }, [lessons]);

  if (!ready) return <p className="container-page py-8 text-sm text-muted-foreground">Loading lessons…</p>;
  if (!lesson) return <p className="container-page py-8">No lessons published for this course yet.</p>;

  const completed = done.includes(lesson.id);

  return (
    <div className="bg-navy pb-[env(safe-area-inset-bottom)] text-navy-foreground">
      <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div>
          <AppLink
            href={`/dashboard/catalog/learn/courses/${slug}`}
            className="inline-flex min-h-11 items-center text-sm text-navy-muted"
          >
            Back to course
          </AppLink>
          <h1 className="font-display text-2xl font-bold">{title}</h1>
        </div>
        <p className="text-sm text-navy-muted">{percent}% complete</p>
      </div>
      <div className="container-page grid gap-4 pb-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="order-2 h-fit rounded-2xl bg-card p-4 text-foreground lg:order-1">
          <p className="text-sm font-semibold text-navy">{title}</p>
          <div className="mt-3 space-y-3">
            {modules.map((module) => {
              const open = openModules.includes(module.title);
              const moduleDone = module.lessons.every((entry) => done.includes(entry.id));
              return (
                <section key={module.title}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center justify-between text-left text-sm font-semibold text-navy"
                    onClick={() =>
                      setOpenModules((current) =>
                        current.includes(module.title)
                          ? current.filter((entry) => entry !== module.title)
                          : [...current, module.title],
                      )
                    }
                  >
                    <span>
                      {moduleDone ? "✓✓ " : ""}
                      {module.title}
                    </span>
                    <span>{open ? "−" : "+"}</span>
                  </button>
                  {open ? (
                    <ol className="mt-2 space-y-1">
                      {module.lessons.map((entry) => {
                        const lessonIndex = lessons.findIndex((item) => item.id === entry.id);
                        const active = lessonIndex === index;
                        const isDone = done.includes(entry.id);
                        return (
                          <li key={entry.id}>
                            <button
                              type="button"
                              className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${
                                active ? "bg-primary-soft text-navy" : "hover:bg-accent"
                              } ${isDone ? "text-muted-foreground line-through" : ""}`}
                              onClick={() => setIndex(lessonIndex)}
                            >
                              {isDone ? (
                                <Check className="size-3.5 text-brand-green" aria-hidden="true" />
                              ) : entry.type === "video" ? (
                                <CirclePlay className="size-3.5" aria-hidden="true" />
                              ) : (
                                <FileText className="size-3.5" aria-hidden="true" />
                              )}
                              {entry.title}
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  ) : null}
                </section>
              );
            })}
          </div>
        </aside>
        <div className="order-1 rounded-2xl bg-card p-4 text-foreground sm:p-5 lg:order-2">
          {lesson.type === "video" || lesson.type === "live_class" ? (
            <DelayedVideoPlayer key={lesson.id} lessonId={lesson.id} url={lesson.url} />
          ) : null}
          {lesson.type === "code_test" ? <CodeCompiler problems={lesson.testConfig} /> : null}
          {lesson.type === "assignment" ? (
            <form
              className="mt-3 space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!user) return;
                const extras = readExtras();
                writeExtras({
                  ...extras,
                  submissions: [
                    {
                      id: crypto.randomUUID(),
                      userId: user.id,
                      studentName: user.name,
                      courseId,
                      lessonId: lesson.id,
                      lessonTitle: lesson.title,
                      fileName: "",
                      link: assignmentLink.trim(),
                      status: "submitted",
                      at: new Date().toISOString(),
                    },
                    ...extras.submissions.filter(
                      (entry) => !(entry.userId === user.id && entry.lessonId === lesson.id),
                    ),
                  ],
                });
                toast.success("Assignment submitted.");
              }}
            >
              <Input
                value={assignmentLink}
                onChange={(event) => setAssignmentLink(event.target.value)}
                placeholder="Assignment file or project link"
              />
              <Button type="submit">Submit assignment</Button>
            </form>
          ) : null}
          {lesson.type === "quiz" || lesson.type === "live_test" || lesson.type === "assignment" ? (
            <p className="rounded-xl border border-border p-3 text-sm">
              {lesson.url ? (
                <a href={lesson.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary">
                  Open {lesson.type.replace("_", " ")}
                </a>
              ) : (
                "No link saved for this lesson yet."
              )}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                {lesson.type.replace("_", " ")}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-navy">{lesson.title}</h2>
            </div>
            <Button
              type="button"
              variant={completed ? "outline" : "default"}
              onClick={() => {
                completeLesson(courseId, lesson.id);
                toast.success(completed ? "Marked incomplete" : "Marked complete");
              }}
            >
              {completed ? "Completed" : "Mark as complete"}
            </Button>
          </div>
          <p className="mt-2 text-muted-foreground">{lesson.notes}</p>
          {lesson.instructions ? <p className="mt-2 text-sm text-muted-foreground">{lesson.instructions}</p> : null}
          {lesson.resourceLinks.length > 0 ? (
            <section className="mt-4 rounded-2xl border border-border p-4">
              <h3 className="font-semibold text-navy">Resources</h3>
              <ul className="mt-2 space-y-2">
                {lesson.resourceLinks.map((resource) => (
                  <li key={`${resource.title}-${resource.link}`}>
                    <a
                      href={resource.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center text-sm font-medium text-primary"
                    >
                      {resource.title}
                    </a>
                    <p className="text-xs text-muted-foreground">{resource.link}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <Progress className="mt-4" value={percent} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={index === lessons.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              Next
            </Button>
            <CertificateClaim courseId={courseId} title={title} eligible={percent === 100} />
          </div>
        </div>
      </div>
    </div>
  );
}

function groupLessons(lessons: CourseLesson[]) {
  const modules: { title: string; lessons: CourseLesson[] }[] = [];
  for (const lesson of lessons) {
    const current = modules.find((entry) => entry.title === lesson.module);
    if (current) current.lessons.push(lesson);
    else modules.push({ title: lesson.module, lessons: [lesson] });
  }
  return modules;
}
