import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { CodingCourseBuilder } from "@/components/admin/CodingCourseBuilder";
import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdminRoute } from "@/lib/admin-guard";
import { useCatalog } from "@/lib/catalog-context";
import { managedCatalog } from "@/lib/catalog-store";
import type { CourseLesson } from "@/lib/content-store";
import { lessonsForCourse } from "@/lib/course-lessons";
import { courseMeta } from "@/lib/lms-store";

export const Route = createFileRoute("/admin/course/$id/preview")({
  beforeLoad: () => requireAdminRoute("/admin/course"),
  head: () => ({ meta: [{ title: "Course preview | IQmath Technologies" }] }),
  component: CoursePreviewPage,
});

function CoursePreviewPage() {
  const { id } = Route.useParams();
  const { overrides, content, contentOverrides, saveContent } = useCatalog();
  const item = managedCatalog(overrides).find((entry) => entry.id === id && entry.kind === "course");
  const meta = courseMeta(id);
  const [lessons, setLessons] = useState<CourseLesson[]>(item ? lessonsForCourse(item.slug, content.courses) : []);
  const [armedId, setArmedId] = useState<string | null>(null);

  if (!item) {
    return (
      <AdminShell title="Course preview">
        <p className="text-sm text-muted-foreground">Course not found.</p>
      </AdminShell>
    );
  }

  if (meta.courseType === "coding") {
    return (
      <AdminShell title="Coding course manager">
        <CodingCourseBuilder courseId={item.id} />
      </AdminShell>
    );
  }

  const save = (next: CourseLesson[]) => {
    setLessons(next);
    saveContent({ ...contentOverrides, courses: { ...contentOverrides.courses, [item.slug]: next } });
  };

  return (
    <AdminShell title="Course preview">
      <AppLink href={`/learn/courses/${item.slug}/learn`} className="text-sm font-semibold text-primary">
        Open player
      </AppLink>
      <ul className="mt-4 space-y-3">
        {lessons.map((lesson, index) => (
          <li key={lesson.id} className="space-y-2 rounded-xl border border-border p-3">
            <Input
              value={lesson.title}
              onChange={(event) =>
                save(lessons.map((entry, entryIndex) => (entryIndex === index ? { ...entry, title: event.target.value } : entry)))
              }
            />
            <Input
              value={lesson.url}
              onChange={(event) =>
                save(lessons.map((entry, entryIndex) => (entryIndex === index ? { ...entry, url: event.target.value } : entry)))
              }
            />
            {lesson.type === "video" ? (
              <Input
                value={lesson.resourceLinks.map((entry) => `${entry.title} | ${entry.link}`).join(", ")}
                onChange={(event) => {
                  const resourceLinks = event.target.value
                    .split(",")
                    .map((part) => part.trim())
                    .filter(Boolean)
                    .flatMap((part) => {
                      const [title, ...rest] = part.split("|");
                      const link = rest.join("|").trim();
                      return title?.trim() && link ? [{ title: title.trim(), link }] : [];
                    });
                  save(lessons.map((entry, entryIndex) => (entryIndex === index ? { ...entry, resourceLinks } : entry)));
                }}
              />
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={index === 0}
                onClick={() => {
                  const next = [...lessons];
                  const current = next[index];
                  const previous = next[index - 1];
                  if (!current || !previous || current.module !== previous.module) return;
                  next[index] = previous;
                  next[index - 1] = current;
                  save(next);
                }}
              >
                Move up
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (armedId !== lesson.id) {
                    setArmedId(lesson.id);
                    window.setTimeout(() => setArmedId((current) => (current === lesson.id ? null : current)), 3000);
                    return;
                  }
                  save(lessons.filter((entry) => entry.id !== lesson.id));
                  setArmedId(null);
                  toast.success("Lesson deleted.");
                }}
              >
                {armedId === lesson.id ? "Click again to delete" : "Delete"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
