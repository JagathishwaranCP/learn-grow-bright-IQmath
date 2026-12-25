import { BookOpen, LibraryBig, Target, Trophy, type LucideIcon } from "lucide-react";

export type Access = "free-paid" | "limited-free" | "paid" | "coming-soon";

export const accessLabels: Record<Access, string> = {
  "free-paid": "Free / Paid",
  "limited-free": "Limited free",
  paid: "Paid",
  "coming-soon": "Coming soon",
};

export interface Area {
  id: "learn" | "practice" | "compete" | "resources";
  number: string;
  title: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  items: { name: string; access: Access }[];
}

export const areas: Area[] = [
  {
    id: "learn",
    number: "01",
    title: "Learn",
    tagline: "Build knowledge",
    description: "Structured courses, live 1:1 teaching and hands-on workshops.",
    icon: BookOpen,
    items: [
      { name: "Courses", access: "free-paid" },
      { name: "Live courses (1:1 mentor)", access: "coming-soon" },
      { name: "Workshops", access: "coming-soon" },
      { name: "Mentorships", access: "paid" },
    ],
  },
  {
    id: "practice",
    number: "02",
    title: "Practice",
    tagline: "Sharpen and test",
    description: "Turn what you learn into skill with drills, tests and interviews.",
    icon: Target,
    items: [
      { name: "Skill Practice", access: "limited-free" },
      { name: "Mock Tests", access: "limited-free" },
      { name: "Hiring Practice", access: "limited-free" },
      { name: "Mock Interviews (scheduled)", access: "paid" },
    ],
  },
  {
    id: "compete",
    number: "03",
    title: "Compete",
    tagline: "Prove it publicly",
    description: "Show what you can do against peers and on real problems.",
    icon: Trophy,
    items: [
      { name: "Competitions", access: "coming-soon" },
      { name: "Hackathons", access: "coming-soon" },
      { name: "Campus Challenges", access: "coming-soon" },
    ],
  },
  {
    id: "resources",
    number: "04",
    title: "Resources",
    tagline: "Support every stage",
    description: "Reading, coding practice and resume templates when you need them.",
    icon: LibraryBig,
    items: [
      { name: "Articles", access: "limited-free" },
      { name: "Coding Practice", access: "limited-free" },
      { name: "Resume Builder (templates)", access: "limited-free" },
    ],
  },
];

export const navLinks = [
  { label: "Learn", hash: "learn" },
  { label: "Practice", hash: "practice" },
  { label: "Compete", hash: "compete" },
  { label: "Resources", hash: "resources" },
  { label: "Pricing", hash: "pricing" },
  { label: "Instructors", hash: "instructors" },
];

/** Counts taken from the platform plan itself, never invented results. */
export const platformFacts = [
  { value: areas.length, label: "Learning areas" },
  {
    value: areas.reduce((sum, area) => sum + area.items.length, 0),
    label: "Ways to learn and practise",
  },
  { value: 3, label: "Learner groups served" },
];
