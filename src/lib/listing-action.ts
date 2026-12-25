import type { CatalogItem, ListingKind } from "@/lib/catalog";
import { publicActionLabel } from "@/lib/app-path";

const enrollKinds: ListingKind[] = [
  "course",
  "live-course",
  "skill-topic",
  "coding",
  "mock-test",
  "hiring-track",
];

const registerKinds: ListingKind[] = ["workshop", "competition", "hackathon", "campus"];

export function isEnrollKind(kind: ListingKind) {
  return enrollKinds.includes(kind);
}

export function isRegisterKind(kind: ListingKind) {
  return registerKinds.includes(kind);
}

export function listingActionLabel(
  item: CatalogItem,
  options: { signedIn: boolean; enrolled: boolean; registered: boolean },
) {
  if (!options.signedIn) {
    if (isEnrollKind(item.kind)) return "Sign in to enroll";
    return publicActionLabel(item, false);
  }
  if (item.kind === "course") return options.enrolled ? "Continue learning" : "Enroll";
  if (item.kind === "live-course") return options.enrolled ? "Continue" : "Enroll";
  if (item.kind === "skill-topic") return options.enrolled ? "Start practice" : "Enroll";
  if (item.kind === "coding") return options.enrolled ? "Solve problem" : "Enroll";
  if (item.kind === "mock-test") return options.enrolled ? "Start test" : "Enroll";
  if (item.kind === "hiring-track") return options.enrolled ? "Start track" : "Enroll";
  if (isRegisterKind(item.kind)) return options.registered ? "Registered" : "Register";
  if (item.kind === "mentorship") return "Book session";
  if (item.kind === "mock-interview") return "Book interview";
  if (item.kind === "article") return "Read article";
  if (item.kind === "resume-template") return "Use template";
  return "Open";
}
