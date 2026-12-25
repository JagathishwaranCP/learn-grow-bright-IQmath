export const freeLimits = {
  skillPracticePerDay: 20,
  mockTestsPerMonth: 3,
  hiringTracksPerMonth: 1,
  premiumArticlesPerMonth: 10,
  codingProblemsPerMonth: 30,
  resumeTemplates: 2,
  resumes: 1,
} as const;

export type LimitKey = keyof typeof freeLimits;

export const limitLabels: Record<LimitKey, string> = {
  skillPracticePerDay: "Skill practice questions today",
  mockTestsPerMonth: "Mock tests this month",
  hiringTracksPerMonth: "Hiring tracks this month",
  premiumArticlesPerMonth: "Premium articles this month",
  codingProblemsPerMonth: "Coding problems this month",
  resumeTemplates: "Basic resume templates",
  resumes: "Saved resumes",
};
