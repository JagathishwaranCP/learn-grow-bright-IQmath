import type { Access } from "@/lib/site-data";

export type AreaId = "learn" | "practice" | "compete" | "resources";

export type ListingKind =
  | "course"
  | "live-course"
  | "workshop"
  | "mentorship"
  | "skill-topic"
  | "mock-test"
  | "hiring-track"
  | "mock-interview"
  | "competition"
  | "hackathon"
  | "campus"
  | "article"
  | "coding"
  | "resume-template";

export type ListingStatus = "open" | "upcoming" | "live" | "ended" | "recorded";

export interface Faq {
  q: string;
  a: string;
}

export interface CatalogItem {
  id: string;
  slug: string;
  kind: ListingKind;
  area: AreaId;
  title: string;
  organiser: string;
  summary: string;
  description: string;
  access: Access;
  priceInr: number;
  category: string;
  level: string;
  language: string;
  duration: string;
  rating: number;
  mode: "online" | "offline" | "hybrid";
  status: ListingStatus;
  tags: string[];
  banner: string;
  featured: boolean;
  whatYouGet: string[];
  eligibility: string;
  faqs: Faq[];
  startsOn?: string;
  endsOn?: string;
  seatsLeft?: number;
  prize?: string;
  teamSize?: string;
  premium?: boolean;
}

export const kindLabels: Record<ListingKind, string> = {
  course: "Course",
  "live-course": "Live Class",
  workshop: "Workshop",
  mentorship: "Mentorship",
  "skill-topic": "Skill Practice",
  "mock-test": "Mock Test",
  "hiring-track": "Hiring Practice",
  "mock-interview": "Mock Interview",
  competition: "Competition",
  hackathon: "Hackathon",
  campus: "Campus Challenge",
  article: "Article",
  coding: "Coding Practice",
  "resume-template": "Resume Builder",
};

export const kindPaths: Record<ListingKind, string> = {
  course: "/learn/courses",
  "live-course": "/learn/live",
  workshop: "/learn/workshops",
  mentorship: "/learn/mentorships",
  "skill-topic": "/practice/skills",
  "mock-test": "/practice/tests",
  "hiring-track": "/practice/hiring",
  "mock-interview": "/practice/interviews",
  competition: "/compete/competitions",
  hackathon: "/compete/hackathons",
  campus: "/compete/campus",
  article: "/resources/articles",
  coding: "/practice/coding",
  "resume-template": "/resources/resume",
};

const defaultFaqs: Faq[] = [
  {
    q: "Do I need an account?",
    a: "You can browse as a guest. Sign in to enroll, register, attempt or book.",
  },
];

function item(
  data: Omit<CatalogItem, "faqs" | "whatYouGet" | "eligibility" | "featured" | "language"> &
    Partial<Pick<CatalogItem, "faqs" | "whatYouGet" | "eligibility" | "featured" | "language">>,
): CatalogItem {
  return {
    language: "English",
    featured: false,
    eligibility: "Open to school students, college students and working learners.",
    whatYouGet: ["Clear outcomes", "Progress you can track", "A next step after you finish"],
    faqs: defaultFaqs,
    ...data,
  };
}

export const catalog: CatalogItem[] = [
  item({
    id: "c1",
    slug: "algebra-foundations",
    kind: "course",
    area: "learn",
    title: "Algebra Foundations",
    organiser: "IQmath Faculty",
    summary: "Build confident algebra for school exams and later problem solving.",
    description:
      "A structured course covering expressions, equations, graphs and word problems, with short lessons and checkpoints.",
    access: "free-paid",
    priceInr: 0,
    category: "Mathematics",
    level: "Beginner",
    duration: "4 weeks",
    rating: 4.6,
    mode: "online",
    status: "open",
    tags: ["algebra", "school", "free"],
    banner: "from-primary to-navy",
    featured: true,
    whatYouGet: ["12 sample lessons", "Practice checkpoints", "Certificate of completion"],
  }),
  item({
    id: "c2",
    slug: "aptitude-campus-ready",
    kind: "course",
    area: "learn",
    title: "Aptitude for Campus Hiring",
    organiser: "IQmath Faculty",
    summary: "Quant, logical reasoning and data interpretation for placement tests.",
    description:
      "Sample placement-prep course with timed drills. Company names are not used; tracks are practice, not official tests.",
    access: "free-paid",
    priceInr: 1499,
    category: "Aptitude",
    level: "Intermediate",
    duration: "6 weeks",
    rating: 4.7,
    mode: "online",
    status: "open",
    tags: ["aptitude", "placements"],
    banner: "from-navy to-primary",
    featured: true,
  }),
  item({
    id: "c3",
    slug: "python-problem-solving",
    kind: "course",
    area: "learn",
    title: "Python Problem Solving",
    organiser: "IQmath Faculty",
    summary: "Write clear Python for contests, interviews and class projects.",
    description: "Sample paid course. Preview the first lesson, then enroll after signing in.",
    access: "paid",
    priceInr: 1999,
    category: "Programming",
    level: "Beginner",
    duration: "5 weeks",
    rating: 4.5,
    mode: "online",
    status: "open",
    tags: ["python", "coding"],
    banner: "from-brand-green-ink to-navy",
  }),
  item({
    id: "c4",
    slug: "data-interpretation-lab",
    kind: "course",
    area: "learn",
    title: "Data Interpretation Lab",
    organiser: "IQmath Faculty",
    summary: "Read tables, charts and caselets without getting lost in the numbers.",
    description: "Sample free course with chart-reading drills and mixed practice sets.",
    access: "free-paid",
    priceInr: 0,
    category: "Aptitude",
    level: "Intermediate",
    duration: "3 weeks",
    rating: 4.4,
    mode: "online",
    status: "open",
    tags: ["di", "charts"],
    banner: "from-primary to-brand-green-ink",
  }),
  item({
    id: "c5",
    slug: "olympiad-math-studio",
    kind: "course",
    area: "learn",
    title: "Olympiad Math Studio",
    organiser: "IQmath Faculty",
    summary: "Number theory, combinatorics and contest habits for school olympiads.",
    description: "Sample advanced school course with weekly problem sets.",
    access: "paid",
    priceInr: 2499,
    category: "Mathematics",
    level: "Advanced",
    duration: "8 weeks",
    rating: 4.8,
    mode: "online",
    status: "open",
    tags: ["olympiad", "school"],
    banner: "from-navy to-brand-green-ink",
  }),
  item({
    id: "lc1",
    slug: "live-quant-clinic",
    kind: "live-course",
    area: "learn",
    title: "Live Quant Clinic",
    organiser: "IQmath Mentors",
    summary: "Weekly live class plus one free intro session with a mentor.",
    description:
      "Sample live course. Choose a mentor and a slot after signing in. Paid plan, with one free intro session.",
    access: "paid",
    priceInr: 2999,
    category: "Aptitude",
    level: "Intermediate",
    duration: "4 weeks live",
    rating: 4.6,
    mode: "online",
    status: "upcoming",
    tags: ["live", "mentor"],
    banner: "from-primary to-navy",
    featured: true,
    startsOn: "2027-01-12",
    seatsLeft: 18,
  }),
  item({
    id: "w1",
    slug: "weekend-interview-workshop",
    kind: "workshop",
    area: "learn",
    title: "Weekend Interview Workshop",
    organiser: "IQmath Careers",
    summary: "Two-hour live workshop on answering aptitude and HR questions.",
    description: "Sample free workshop. Register, add to calendar, then join when it goes live.",
    access: "free-paid",
    priceInr: 0,
    category: "Careers",
    level: "Beginner",
    duration: "2 hours",
    rating: 4.3,
    mode: "online",
    status: "upcoming",
    tags: ["workshop", "interview"],
    banner: "from-brand-green-ink to-primary",
    featured: true,
    startsOn: "2027-01-04",
    seatsLeft: 42,
  }),
  item({
    id: "w2",
    slug: "recorded-excel-for-analysts",
    kind: "workshop",
    area: "learn",
    title: "Excel for Analysts",
    organiser: "IQmath Careers",
    summary: "Recorded workshop on cleaning data and building simple dashboards.",
    description: "Sample paid recorded workshop. Watch after purchase.",
    access: "paid",
    priceInr: 499,
    category: "Analytics",
    level: "Beginner",
    duration: "90 min recording",
    rating: 4.2,
    mode: "online",
    status: "recorded",
    tags: ["excel", "recorded"],
    banner: "from-navy to-primary",
  }),
  item({
    id: "m1",
    slug: "ananya-shah",
    kind: "mentorship",
    area: "learn",
    title: "Ananya Shah · Quant mentor",
    organiser: "IQmath Mentors",
    summary: "Placement quant, mock interviews and weekly study plans.",
    description:
      "Quant mentoring for campus hiring, with mock interviews and weekly study plans. Book a session after signing in.",
    access: "paid",
    priceInr: 799,
    category: "Aptitude",
    level: "All levels",
    duration: "45 min session",
    rating: 4.9,
    mode: "online",
    status: "open",
    tags: ["mentor", "quant"],
    banner: "from-primary to-navy",
    featured: true,
  }),
  item({
    id: "m2",
    slug: "rohan-mehta",
    kind: "mentorship",
    area: "learn",
    title: "Rohan Mehta · Coding mentor",
    organiser: "IQmath Mentors",
    summary: "DSA interviews, contest strategy and project reviews.",
    description: "Coding mentorship for interviews, contests and project reviews. Book a session after signing in.",
    access: "paid",
    priceInr: 999,
    category: "Programming",
    level: "Intermediate",
    duration: "45 min session",
    rating: 4.7,
    mode: "online",
    status: "open",
    tags: ["mentor", "coding"],
    banner: "from-navy to-brand-green-ink",
  }),
];
