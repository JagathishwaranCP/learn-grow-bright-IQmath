import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCatalog } from "@/lib/catalog-context";
import { emptyLesson, isLessonType, readCodeTestProblems, type CourseLesson, type LessonType } from "@/lib/content-store";
import { lessonsForCourse } from "@/lib/course-lessons";

const lessonTypes: { type: LessonType; label: string }[] = [
  { type: "note", label: "Note" },
  { type: "video", label: "Video" },
  { type: "quiz", label: "Quiz" },
  { type: "code_test", label: "Code Test" },
  { type: "assignment", label: "Assignment" },
  { type: "live_class", label: "Live Class" },
  { type: "live_test", label: "Live Test" },
];

export function StandardCourseBuilder({ slug }: { slug: string }) {
  const { content, contentOverrides, saveContent } = useCatalog();
  const [lessons, setLessons] = useState<CourseLesson[]>(lessonsForCourse(slug, content.courses));
  const [moduleName, setModuleName] = useState("Week 1");
  const [selectedModule, setSelectedModule] = useState(lessons[0]?.module ?? "");
  const modules = [...new Set(lessons.map((entry) => entry.module))];

  const persist = (next: CourseLesson[]) => {
    setLessons(next);
    saveContent({ ...contentOverrides, courses: { ...contentOverrides.courses, [slug]: next } });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Input value={moduleName} onChange={(event) => setModuleName(event.target.value)} placeholder="Module title" />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const title = moduleName.trim();
            if (!title) return;
            persist([
              ...lessons,
              emptyLesson({ id: crypto.randomUUID(), title: "New lesson", module: title, type: "note" }),
            ]);
            setSelectedModule(title);
            toast.success("Module added.");
          }}
        >
          Add module
        </Button>
      </div>
      <label className="block text-sm">
        Module for new lessons
        <select
          className="mt-1 h-11 w-full rounded-md border border-input px-2 text-sm"
          value={selectedModule}
          onChange={(event) => setSelectedModule(event.target.value)}
        >
          <option value="">Select a module</option>
          {modules.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap gap-2">
        {lessonTypes.map((entry) => (
          <Button
            key={entry.type}
            type="button"
            variant="outline"
            onClick={() => {
              if (!selectedModule) {
                toast.error("Select a module first.");
                return;
              }
              persist([
                ...lessons,
                emptyLesson({
                  id: crypto.randomUUID(),
                  title: `New ${entry.label}`,
                  module: selectedModule,
                  type: entry.type,
                  testConfig:
                    entry.type === "code_test"
                      ? [
                          {
                            title: "Problem 1",
                            description: "Return the input.",
                            difficulty: "Easy",
                            testCases: [{ input: "1", output: "1" }],
                          },
                        ]
                      : [],
                }),
              ]);
            }}
          >
            {entry.label}
          </Button>
        ))}
      </div>
      <ul className="space-y-3">
        {lessons.map((lesson, index) => (
          <li key={lesson.id} className="space-y-2 rounded-xl border border-border p-3">
            <Input
              value={lesson.module}
              onChange={(event) =>
                persist(lessons.map((entry, entryIndex) => (entryIndex === index ? { ...entry, module: event.target.value } : entry)))
              }
            />
            <Input
              value={lesson.title}
              onChange={(event) =>
                persist(lessons.map((entry, entryIndex) => (entryIndex === index ? { ...entry, title: event.target.value } : entry)))
              }
            />
            <select
              className="h-11 rounded-md border border-input px-2 text-sm"
              value={lesson.type}
              onChange={(event) => {
                const nextType = event.target.value;
                if (!isLessonType(nextType)) return;
                persist(
                  lessons.map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, type: nextType } : entry,
                  ),
                );
              }}
            >
              {lessonTypes.map((entry) => (
                <option key={entry.type} value={entry.type}>
                  {entry.label}
                </option>
              ))}
            </select>
            <Input
              value={lesson.url}
              onChange={(event) =>
                persist(lessons.map((entry, entryIndex) => (entryIndex === index ? { ...entry, url: event.target.value } : entry)))
              }
              placeholder="YouTube, Drive, or form URL"
            />
            {lesson.type === "video" ? (
              <Textarea
                value={lesson.resourceLinks.map((entry) => `${entry.title} | ${entry.link}`).join("\n")}
                onChange={(event) => {
                  const resourceLinks = event.target.value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .flatMap((line) => {
                      const [title, ...rest] = line.split("|");
                      const link = rest.join("|").trim();
                      return title?.trim() && link ? [{ title: title.trim(), link }] : [];
                    });
                  persist(lessons.map((entry, entryIndex) => (entryIndex === index ? { ...entry, resourceLinks } : entry)));
                }}
                placeholder="Resources: title | https://..."
              />
            ) : null}
            {lesson.type === "assignment" || lesson.type === "note" ? (
              <Textarea
                value={lesson.instructions || lesson.notes}
                onChange={(event) =>
                  persist(
                    lessons.map((entry, entryIndex) =>
                      entryIndex === index
                        ? { ...entry, instructions: event.target.value, notes: event.target.value }
                        : entry,
                    ),
                  )
                }
                placeholder="Instructions or notes"
              />
            ) : null}
            {lesson.type === "code_test" ? (
              <Textarea
                value={JSON.stringify(lesson.testConfig, null, 2)}
                onChange={(event) => {
                  try {
                    const parsed: unknown = JSON.parse(event.target.value);
                    persist(
                      lessons.map((entry, entryIndex) =>
                        entryIndex === index ? { ...entry, testConfig: readCodeTestProblems(parsed) } : entry,
                      ),
                    );
                  } catch {
                    return;
                  }
                }}
              />
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => persist(lessons.filter((entry) => entry.id !== lesson.id))}
            >
              Delete lesson
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
