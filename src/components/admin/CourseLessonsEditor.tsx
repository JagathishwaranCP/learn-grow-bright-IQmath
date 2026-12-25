import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCatalog } from "@/lib/catalog-context";
import { lessonsForCourse } from "@/lib/course-lessons";
import { emptyLesson, isLessonType, type CourseLesson, type ResourceLink } from "@/lib/content-store";

function resourcesToText(links: ResourceLink[]) {
  return links.map((entry) => `${entry.title} | ${entry.link}`).join("\n");
}

function resourcesFromText(value: string): ResourceLink[] {
  return value
    .split("\n")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => {
      const [title, ...rest] = entry.split("|");
      const link = rest.join("|").trim();
      const name = title?.trim() ?? "";
      return name && link ? [{ title: name, link }] : [];
    });
}

export function CourseLessonsEditor({ slug }: { slug: string }) {
  const { content, contentOverrides, saveContent } = useCatalog();
  const [lessons, setLessons] = useState<CourseLesson[]>(lessonsForCourse(slug, content.courses));

  function updateLesson(index: number, patch: Partial<CourseLesson>) {
    setLessons((entries) => entries.map((entry, entryIndex) => (entryIndex === index ? { ...entry, ...patch } : entry)));
  }

  function moveLesson(index: number, direction: -1 | 1) {
    setLessons((entries) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= entries.length) return entries;
      const next = [...entries];
      const current = next[index];
      const swap = next[nextIndex];
      if (!current || !swap) return entries;
      next[index] = swap;
      next[nextIndex] = current;
      return next;
    });
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-semibold text-navy">Course lessons and recorded videos</h2>
      <p className="text-sm text-muted-foreground">
        Add a YouTube or Google Drive recording for each video lesson. Students see these only after they enroll.
      </p>
      {lessons.map((lesson, index) => (
        <div key={lesson.id} className="space-y-2 rounded-xl border border-border p-3">
          <Input
            value={lesson.module}
            onChange={(event) => updateLesson(index, { module: event.target.value })}
            placeholder="Module"
          />
          <Input
            value={lesson.title}
            onChange={(event) => updateLesson(index, { title: event.target.value })}
            placeholder="Lesson title"
          />
          <select
            className="h-9 rounded-md border border-input px-2 text-sm"
            value={lesson.type}
            onChange={(event) => {
              if (isLessonType(event.target.value)) updateLesson(index, { type: event.target.value });
            }}
          >
            <option value="video">Recorded video</option>
            <option value="note">Notes</option>
            <option value="quiz">Quiz</option>
            <option value="assignment">Assignment</option>
            <option value="code_test">Code Test</option>
            <option value="live_class">Live Class</option>
            <option value="live_test">Live Test</option>
          </select>
          {lesson.type === "video" ? (
            <>
              <Input
                value={lesson.url}
                onChange={(event) => updateLesson(index, { url: event.target.value })}
                placeholder="YouTube or Google Drive video URL"
              />
              <Textarea
                value={resourcesToText(lesson.resourceLinks)}
                onChange={(event) => updateLesson(index, { resourceLinks: resourcesFromText(event.target.value) })}
                placeholder="Resources, one per line: title | https://..."
              />
            </>
          ) : null}
          <Textarea
            value={lesson.notes}
            onChange={(event) => updateLesson(index, { notes: event.target.value })}
            placeholder="Lesson notes"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => moveLesson(index, -1)} disabled={index === 0}>
              Move up
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => moveLesson(index, 1)}
              disabled={index === lessons.length - 1}
            >
              Move down
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setLessons((entries) => entries.filter((_, entryIndex) => entryIndex !== index))}
            >
              Remove lesson
            </Button>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setLessons((entries) => [
              ...entries,
              emptyLesson({
                id: `lesson-${Date.now()}`,
                title: "New recorded lesson",
                type: "video",
                module: entries[entries.length - 1]?.module ?? "Lessons",
              }),
            ])
          }
        >
          Add lesson
        </Button>
        <Button
          type="button"
          onClick={() => {
            const cleaned = lessons
              .filter((lesson) => lesson.title.trim())
              .map((lesson) => ({
                ...lesson,
                title: lesson.title.trim(),
                module: lesson.module.trim() || "Lessons",
                resourceLinks: lesson.resourceLinks.filter((entry) => entry.title.trim() && entry.link.trim()),
              }));
            saveContent({
              ...contentOverrides,
              courses: { ...contentOverrides.courses, [slug]: cleaned },
            });
            toast.success("Course lessons saved.");
          }}
        >
          Save lessons
        </Button>
      </div>
    </div>
  );
}
