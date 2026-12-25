import type { ListingKind, ListingStatus } from "@/lib/catalog";

export interface CatalogPage {
  path: string;
  kind: ListingKind;
  title: string;
  description: string;
  statuses?: ListingStatus[];
}

export const catalogPages: CatalogPage[] = [
  {
    path: "learn/courses",
    kind: "course",
    title: "Courses",
    description: "Enroll and continue courses from this section.",
  },
  {
    path: "learn/live",
    kind: "live-course",
    title: "Live Classes",
    description: "Weekly live classes with a mentor.",
    statuses: ["open", "upcoming", "live", "ended"],
  },
  {
    path: "learn/workshops",
    kind: "workshop",
    title: "Workshops",
    description: "Register for hands-on workshops from this section.",
  },
  {
    path: "learn/mentorships",
    kind: "mentorship",
    title: "Mentorship",
    description: "Book a mentor session from this section.",
  },
  {
    path: "practice/skills",
    kind: "skill-topic",
    title: "Skill Practice",
    description: "Topic drills with daily free limits.",
  },
  {
    path: "practice/tests",
    kind: "mock-test",
    title: "Mock Tests",
    description: "Timed sample tests with saved results.",
  },
  {
    path: "practice/hiring",
    kind: "hiring-track",
    title: "Hiring Practice",
    description: "Placement-style practice tracks.",
  },
  {
    path: "practice/interviews",
    kind: "mock-interview",
    title: "Mock Interviews",
    description: "Scheduled sample interview slots.",
  },
  {
    path: "compete/competitions",
    kind: "competition",
    title: "Competitions",
    description: "Register for open challenges from this section.",
  },
  {
    path: "compete/hackathons",
    kind: "hackathon",
    title: "Hackathons",
    description: "Build weekends and prize challenges.",
  },
  {
    path: "compete/campus",
    kind: "campus",
    title: "Campus Challenges",
    description: "College contests and campus leagues.",
  },
  {
    path: "resources/articles",
    kind: "article",
    title: "Articles",
    description: "Reading for study and career stages.",
  },
  {
    path: "practice/coding",
    kind: "coding",
    title: "Coding Practice",
    description: "Problems with a browser solver.",
  },
];

export function catalogPageByPath(path: string) {
  return catalogPages.find((page) => page.path === path);
}
