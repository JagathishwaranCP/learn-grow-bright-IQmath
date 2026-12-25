export type HiringRoundKind = "test" | "interview";

export interface HiringSkill {
  title: string;
  href: string;
}

export interface HiringRound {
  id: string;
  title: string;
  kind: HiringRoundKind;
  questions: number;
  minutes: number;
  summary: string;
}

export interface HiringTrack {
  slug: string;
  title: string;
  employers: string[];
  rounds: HiringRound[];
  skills: HiringSkill[];
}

export interface InterviewPrompt {
  id: string;
  prompt: string;
}

export const HIRING_PASS_PERCENT = 60;

export const interviewSlots = ["2027-01-15 18:00 IST", "2027-01-16 11:00 IST", "2027-01-17 16:30 IST"] as const;

export const hiringTracks: Record<string, HiringTrack> = {
  "cloud-engineer-track": {
    slug: "cloud-engineer-track",
    title: "Cloud Engineer",
    employers: [
      "Campus cloud operations",
      "Infrastructure services",
      "Platform engineering",
      "Site reliability",
      "DevOps consulting",
    ],
    rounds: [
      {
        id: "aptitude",
        title: "Aptitude, Reasoning & Verbal",
        kind: "test",
        questions: 8,
        minutes: 15,
        summary: "Timed sample questions in the same format as a campus screen.",
      },
      {
        id: "cloud-mcq",
        title: "Cloud & Infrastructure MCQ",
        kind: "test",
        questions: 8,
        minutes: 30,
        summary: "Timed sample questions on cloud basics and infrastructure.",
      },
      {
        id: "problem-solving",
        title: "Cloud Infrastructure Problem Solving",
        kind: "test",
        questions: 8,
        minutes: 45,
        summary: "Timed sample questions on troubleshooting and design choices.",
      },
      {
        id: "technical-interview",
        title: "Cloud Engineering Interview",
        kind: "interview",
        questions: 4,
        minutes: 20,
        summary: "Scheduled sample cloud interview after the test rounds.",
      },
      {
        id: "hr-interview",
        title: "HR Interview",
        kind: "interview",
        questions: 4,
        minutes: 10,
        summary: "Scheduled sample HR interview after the cloud interview.",
      },
    ],
    skills: [
      { title: "Cloud Architecture", href: "/practice/skills/cloud-architecture" },
      { title: "Cloud computing", href: "/practice/skills/cloud-computing" },
      { title: "Cloud platform basics", href: "/practice/skills/cloud-platform-basics" },
      { title: "Infrastructure as code", href: "/practice/skills/infrastructure-as-code" },
      { title: "Terraform", href: "/practice/skills/terraform" },
    ],
  },
  "software-engineer-track": {
    slug: "software-engineer-track",
    title: "Software Engineer",
    employers: [
      "Campus IT services",
      "Product engineering",
      "Cloud platforms",
      "Enterprise software",
      "Startup engineering",
    ],
    rounds: [
      {
        id: "aptitude",
        title: "Aptitude, Reasoning & Verbal",
        kind: "test",
        questions: 8,
        minutes: 15,
        summary: "Timed sample questions in the same format as a campus screen.",
      },
      {
        id: "technical-mcq",
        title: "Software Engineering MCQ",
        kind: "test",
        questions: 6,
        minutes: 20,
        summary: "Timed sample questions on programming and software basics.",
      },
      {
        id: "problem-solving",
        title: "Coding Problem Solving",
        kind: "test",
        questions: 8,
        minutes: 20,
        summary: "Timed sample questions on data structures and complexity.",
      },
      {
        id: "technical-interview",
        title: "Software Engineering Interview",
        kind: "interview",
        questions: 4,
        minutes: 30,
        summary: "Scheduled sample technical interview after the test rounds.",
      },
      {
        id: "hr-interview",
        title: "HR Interview",
        kind: "interview",
        questions: 4,
        minutes: 20,
        summary: "Scheduled sample HR interview after the technical interview.",
      },
    ],
    skills: [
      { title: "Percentages", href: "/practice/skills/percentages" },
      { title: "Logical Puzzles", href: "/practice/skills/logical-puzzles" },
      { title: "Reading Comprehension", href: "/practice/skills/reading-comprehension" },
      { title: "Coding MCQ Sprint", href: "/practice/tests/coding-mcq-sprint" },
    ],
  },
  "analyst-track": {
    slug: "analyst-track",
    title: "Analyst",
    employers: [
      "Campus analytics",
      "Business intelligence",
      "Consulting analysis",
      "Operations reporting",
      "Finance analysis",
    ],
    rounds: [
      {
        id: "aptitude",
        title: "Quant & Aptitude",
        kind: "test",
        questions: 8,
        minutes: 15,
        summary: "Timed sample questions on percentages and numerical reasoning.",
      },
      {
        id: "caselets",
        title: "Analyst Caselets MCQ",
        kind: "test",
        questions: 6,
        minutes: 20,
        summary: "Timed sample questions on charts, KPIs and caselets.",
      },
      {
        id: "problem-solving",
        title: "Analytics Problem Solving",
        kind: "test",
        questions: 6,
        minutes: 20,
        summary: "Timed sample questions on data interpretation.",
      },
      {
        id: "technical-interview",
        title: "Analyst Interview",
        kind: "interview",
        questions: 4,
        minutes: 30,
        summary: "Scheduled sample analyst interview after the test rounds.",
      },
      {
        id: "hr-interview",
        title: "HR Interview",
        kind: "interview",
        questions: 4,
        minutes: 20,
        summary: "Scheduled sample HR interview after the analyst interview.",
      },
    ],
    skills: [
      { title: "Percentages", href: "/practice/skills/percentages" },
      { title: "Reading Comprehension", href: "/practice/skills/reading-comprehension" },
      { title: "Campus Aptitude Mock", href: "/practice/tests/campus-aptitude-mock" },
      { title: "Logical Puzzles", href: "/practice/skills/logical-puzzles" },
    ],
  },
};

export const standaloneInterviews: Record<
  string,
  { title: string; minutes: number; prompts: InterviewPrompt[] }
> = {
  "technical-interview": {
    title: "Technical Mock Interview",
    minutes: 45,
    prompts: [
      { id: "ti1", prompt: "Walk through a project you built and the problem it solved." },
      { id: "ti2", prompt: "How would you find a bug that appears only in production?" },
      { id: "ti3", prompt: "Explain a data structure you would use for undo and redo." },
      { id: "ti4", prompt: "How do you decide between a simple solution and a faster one?" },
    ],
  },
  "hr-interview": {
    title: "HR Mock Interview",
    minutes: 30,
    prompts: [
      { id: "hi1", prompt: "Tell me about yourself and why this role interests you." },
      { id: "hi2", prompt: "Describe a time you worked through a disagreement in a team." },
      { id: "hi3", prompt: "What would you want to learn in your first three months?" },
      { id: "hi4", prompt: "How do you handle a deadline that starts to slip?" },
    ],
  },
};

export function hiringTrack(slug: string) {
  return hiringTracks[slug];
}

export function hiringRound(slug: string, roundId: string) {
  return hiringTrack(slug)?.rounds.find((round) => round.id === roundId);
}

export function hiringResultId(trackSlug: string, roundId: string) {
  return `hiring:${trackSlug}:${roundId}`;
}

export function interviewBookingId(scope: string, roundId: string) {
  return `interview:${scope}:${roundId}`;
}

export function interviewPrompts(trackSlug: string, roundId: string): InterviewPrompt[] {
  if (roundId === "hr-interview") return standaloneInterviews["hr-interview"]?.prompts ?? [];
  if (trackSlug === "cloud-engineer-track") {
    return [
      { id: "ci1", prompt: "How would you explain a virtual machine, a container and a serverless function?" },
      { id: "ci2", prompt: "A service is slow after a deploy. What would you check first?" },
      { id: "ci3", prompt: "How do you keep credentials out of application code in the cloud?" },
      { id: "ci4", prompt: "Walk through how you would design a simple highly available web app." },
    ];
  }
  if (trackSlug === "analyst-track") {
    return [
      { id: "ai1", prompt: "How would you explain a sudden drop in a weekly metric?" },
      { id: "ai2", prompt: "Which chart would you use for a trend, and why?" },
      { id: "ai3", prompt: "Walk through how you would check a spreadsheet for bad data." },
      { id: "ai4", prompt: "How do you present a finding to someone who does not like numbers?" },
    ];
  }
  return standaloneInterviews["technical-interview"]?.prompts ?? [];
}
