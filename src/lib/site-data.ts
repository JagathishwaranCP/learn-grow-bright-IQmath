import {
  BookOpen,
  Code2,
  GraduationCap,
  LibraryBig,
  Mic,
  Target,
  Trophy,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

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
  href: string;
  image: string;
  icon: LucideIcon;
  items: { name: string; access: Access; href: string }[];
}

export const areas: Area[] = [
  {
    id: "learn",
    number: "01",
    title: "Learn",
    tagline: "Build knowledge",
    description: "Structured courses, live classes and hands-on workshops.",
    href: "/learn",
    image: "/home/area-learn.jpg",
    icon: BookOpen,
    items: [
      { name: "Courses", access: "free-paid", href: "/learn/courses" },
      { name: "Live Classes", access: "paid", href: "/learn/live" },
      { name: "Workshops", access: "free-paid", href: "/learn/workshops" },
      { name: "Mentorship", access: "paid", href: "/learn/mentorships" },
    ],
  },
  {
    id: "practice",
    number: "02",
    title: "Practice",
    tagline: "Sharpen and test",
    description: "Turn what you learn into skill with drills, coding, tests and interviews.",
    href: "/practice",
    image: "/home/area-practice.jpg",
    icon: Target,
    items: [
      { name: "Skill Practice", access: "limited-free", href: "/practice/skills" },
      { name: "Coding Practice", access: "limited-free", href: "/practice/coding" },
      { name: "Mock Tests", access: "limited-free", href: "/practice/tests" },
      { name: "Hiring Practice", access: "limited-free", href: "/practice/hiring" },
      { name: "Mock Interviews", access: "paid", href: "/practice/interviews" },
    ],
  },
  {
    id: "compete",
    number: "03",
    title: "Compete",
    tagline: "Prove it publicly",
    description: "Show what you can do against peers and on real problems.",
    href: "/compete",
    image: "/home/area-compete.jpg",
    icon: Trophy,
    items: [
      { name: "Competitions", access: "free-paid", href: "/compete/competitions" },
      { name: "Hackathons", access: "free-paid", href: "/compete/hackathons" },
      { name: "Campus Challenges", access: "free-paid", href: "/compete/campus" },
    ],
  },
  {
    id: "resources",
    number: "04",
    title: "Resources",
    tagline: "Support every stage",
    description: "Articles and resume templates when you need them.",
    href: "/resources",
    image: "/home/area-resources.jpg",
    icon: LibraryBig,
    items: [
      { name: "Articles", access: "limited-free", href: "/resources/articles" },
      { name: "Resume Builder", access: "limited-free", href: "/resources/resume" },
    ],
  },
];

export const navMenus = areas.map((area) => ({
  label: area.title,
  href: area.href,
  items: area.items,
}));

export const workspaceNav = [
  {
    title: "Account Center",
    items: [{ name: "Overview", href: "/dashboard", icon: "/icons/overview.png" }],
  },
  {
    title: "Learning Hub",
    items: [
      { name: "Courses", href: "/dashboard/catalog/learn/courses", icon: "/icons/courses.png" },
      { name: "Live Sessions", href: "/dashboard/catalog/learn/live", icon: "/icons/live.png" },
      { name: "Workshops", href: "/dashboard/catalog/learn/workshops", icon: "/icons/workshops.png" },
      { name: "Mentorship", href: "/dashboard/catalog/learn/mentorships", icon: "/icons/mentorship.png" },
    ],
  },
  {
    title: "Career Preparation",
    items: [
      { name: "Skill Assessments", href: "/dashboard/catalog/practice/skills", icon: "/icons/skills.png" },
      { name: "Coding Lab", href: "/dashboard/catalog/practice/coding", icon: "/icons/coding.png" },
      { name: "Mock Tests", href: "/dashboard/catalog/practice/tests", icon: "/icons/tests.png" },
      { name: "Placement Prep", href: "/dashboard/catalog/practice/hiring", icon: "/icons/hiring.png" },
      { name: "Mock Interviews", href: "/dashboard/catalog/practice/interviews", icon: "/icons/interviews.png" },
    ],
  },
  {
    title: "Competition Arena",
    items: [
      { name: "Competitions", href: "/dashboard/catalog/compete/competitions", icon: "/icons/competitions.png" },
      { name: "Hackathons", href: "/dashboard/catalog/compete/hackathons", icon: "/icons/hackathons.png" },
      { name: "Campus Challenges", href: "/dashboard/catalog/compete/campus", icon: "/icons/campus.png" },
    ],
  },
  {
    title: "Resource Center",
    items: [
      { name: "Insights & Articles", href: "/dashboard/catalog/resources/articles", icon: "/icons/articles.png" },
      { name: "Resume Builder", href: "/dashboard/catalog/resources/resume", icon: "/icons/resume.png" },
    ],
  },
] as const;

export const workspaceAccountLinks = [
  { name: "Plans & Billing", href: "/dashboard/billing", icon: "/icons/billing.png" },
  { name: "My Profile", href: "/dashboard/profile", icon: "/icons/profile.png" },
] as const;

const workspaceTitles: Record<string, string> = {
  learn: "Learning Hub",
  practice: "Career Preparation",
  compete: "Competition Arena",
  resources: "Resource Center",
  "learn/courses": "Courses",
  "learn/live": "Live Sessions",
  "learn/workshops": "Workshops",
  "learn/mentorships": "Mentorship",
  "practice/skills": "Skill Assessments",
  "practice/coding": "Coding Lab",
  "practice/tests": "Mock Tests",
  "practice/hiring": "Placement Prep",
  "practice/interviews": "Mock Interviews",
  "compete/competitions": "Competitions",
  "compete/hackathons": "Hackathons",
  "compete/campus": "Campus Challenges",
  "resources/articles": "Insights & Articles",
  "resources/resume": "Resume Builder",
};

export function workspaceTitle(path: string) {
  return workspaceTitles[path];
}

export const homeHero = {
  lead: "Build your next",
  accent: "skill!",
  description:
    "Learn with courses and mentors, practise with mocks and coding, compete in challenges, and keep every result with the section you used.",
  note: "Browse every listing as a guest. Sign in to enroll, register, attempt and save progress.",
  image: "/home/hero-learners.jpg",
};

export const homeTiles: { label: string; href: string; icon: LucideIcon; blurb: string; image: string }[] = [
  {
    label: "Courses",
    href: "/learn/courses",
    icon: BookOpen,
    blurb: "Structured lessons with checkpoints, from school algebra to campus aptitude.",
    image: "/home/section-courses.jpg",
  },
  {
    label: "Live Classes",
    href: "/learn/live",
    icon: GraduationCap,
    blurb: "Scheduled faculty sessions with a clear topic, time and next practice step.",
    image: "/home/section-live.jpg",
  },
  {
    label: "Competitions",
    href: "/compete/competitions",
    icon: Trophy,
    blurb: "Timed challenges where you can test skill against peers and earn recognition.",
    image: "/home/section-exam.jpg",
  },
  {
    label: "Mock Tests",
    href: "/practice/tests",
    icon: Target,
    blurb: "Exam-style papers for school checks, campus hiring and skill review.",
    image: "/home/section-exam.jpg",
  },
  {
    label: "Mock Interviews",
    href: "/practice/interviews",
    icon: Mic,
    blurb: "Practice speaking through technical and aptitude questions before the real round.",
    image: "/home/section-interview.jpg",
  },
  {
    label: "Hackathons",
    href: "/compete/hackathons",
    icon: Code2,
    blurb: "Build a working solution in a short window and show how you solve problems.",
    image: "/home/section-hackathon.jpg",
  },
  {
    label: "Mentorship",
    href: "/learn/mentorships",
    icon: Users,
    blurb: "Book focused guidance for exams, projects, interviews or a study plan.",
    image: "/home/section-mentorship.jpg",
  },
  {
    label: "Workshops",
    href: "/learn/workshops",
    icon: Wrench,
    blurb: "Short hands-on sessions that turn one topic into a usable skill.",
    image: "/home/section-workshop.jpg",
  },
  {
    label: "Coding Practice",
    href: "/practice/coding",
    icon: Code2,
    blurb: "Solve focused problems, check your approach and build speed with each attempt.",
    image: "/home/section-coding.jpg",
  },
];

export const homeTrustStats: {
  value: number;
  suffix: string;
  label: string;
  detail: string;
  decimals?: number;
}[] = [
  { value: 2400, suffix: "+", label: "Learners", detail: "Students exploring courses, practice and contests" },
  { value: 860, suffix: "+", label: "Certified students", detail: "Learners who finished a course path" },
  { value: 48, suffix: "", label: "Live listings", detail: "Courses, mocks, mentors and challenges" },
  {
    value: 47,
    suffix: "/5",
    label: "Average rating",
    detail: "Learner score across reviewed listings",
    decimals: 1,
  },
];

export const homeTrustPoints: { title: string; body: string; image: string }[] = [
  {
    title: "Clear access before you pay",
    body: "Every listing shows whether it is free, limited free or paid, so students know the next step before signing in.",
    image: "/home/section-courses.jpg",
  },
  {
    title: "Progress stays with the learner",
    body: "Enrollment, mocks, streaks and saved items sit in each section after login.",
    image: "/home/section-coding.jpg",
  },
  {
    title: "Certificates after completion",
    body: "Finished courses issue a completion record that certified students can review on their profile.",
    image: "/home/trust-learners.jpg",
  },
];

export const homeAudience: { title: string; body: string; image: string; href: string }[] = [
  {
    title: "School students",
    body: "Build algebra, reasoning and exam confidence with guided courses, class practice and timed papers.",
    image: "/home/audience-school.jpg",
    href: "/learn/courses",
  },
  {
    title: "College students",
    body: "Prepare for campus hiring with aptitude courses, mock tests, coding practice and competitions.",
    image: "/home/audience-college.jpg",
    href: "/practice/tests",
  },
  {
    title: "Working professionals",
    body: "Upskill around a job with mentorship, workshops and mock interviews that fit a weekly plan.",
    image: "/home/audience-work.jpg",
    href: "/learn/mentorships",
  },
];

export const homeReviews: { name: string; role: string; quote: string; certified: boolean; image: string }[] = [
  {
    name: "Asha R.",
    role: "College learner",
    quote: "The course path was easy to follow, and the mock after each topic showed exactly what I still needed to practise.",
    certified: true,
    image: "/home/review-asha.jpg",
  },
  {
    name: "Rohan M.",
    role: "School student",
    quote: "I could browse competitions and skill drills first, then sign in when I was ready to attempt a timed paper.",
    certified: true,
    image: "/home/review-rohan.jpg",
  },
  {
    name: "Meera K.",
    role: "Working professional",
    quote: "Mentorship booking and interview practice sat in one place, which made weekly preparation feel organised.",
    certified: true,
    image: "/home/review-meera.jpg",
  },
];

export const homeSteps: { step: string; title: string; body: string; image: string }[] = [
  {
    step: "01",
    title: "Explore",
    body: "Open Learn, Practice, Compete or Resources and read every listing without an account.",
    image: "/home/section-courses.jpg",
  },
  {
    step: "02",
    title: "Sign in",
    body: "Create a free student account when you want to enroll, register, attempt or book.",
    image: "/home/section-live.jpg",
  },
  {
    step: "03",
    title: "Practise",
    body: "Use courses, coding, mocks and interviews, then keep streaks and results in each section.",
    image: "/home/section-coding.jpg",
  },
  {
    step: "04",
    title: "Show progress",
    body: "Collect certificates, badges and competition records as you finish each path.",
    image: "/home/trust-learners.jpg",
  },
];

export const homeRails: { title: string; description: string; href: string; kinds: string[]; image: string }[] = [
  {
    title: "Competitions",
    description: "See the challenges students are talking about right now.",
    href: "/compete/competitions",
    kinds: ["competition"],
    image: "/topics/iqmath-open-quant.jpg",
  },
  {
    title: "Courses",
    description: "Open a structured course and keep a clear next lesson.",
    href: "/learn/courses",
    kinds: ["course"],
    image: "/topics/algebra-foundations.jpg",
  },
  {
    title: "Practice",
    description: "Sharpen skills with drills, coding problems and timed mocks.",
    href: "/practice",
    kinds: ["skill-topic", "coding", "mock-test"],
    image: "/topics/logical-puzzles.jpg",
  },
];

export const homeHighlights: { title: string; body: string; href: string; cta: string; image: string }[] = [
  {
    title: "Coding Practice",
    body: "Pick a topic, solve problems, and build speed with each attempt.",
    href: "/practice/coding",
    cta: "Start now",
    image: "/topics/two-sum-pairs.jpg",
  },
  {
    title: "Mock Tests",
    body: "Sit timed papers for school exams, campus hiring and skill checks.",
    href: "/practice/tests",
    cta: "Start now",
    image: "/topics/campus-aptitude-mock.jpg",
  },
  {
    title: "Courses",
    body: "Follow structured lessons with checkpoints and a clear next step.",
    href: "/learn/courses",
    cta: "Browse courses",
    image: "/topics/python-problem-solving.jpg",
  },
];

export const footerLinks = [
  { label: "About", href: "/about" },
  { label: "Explore", href: "/explore" },
  { label: "Contact", href: "/contact" },
  { label: "Support", href: "/support" },
  { label: "Careers", href: "/careers" },
  { label: "Become a Mentor", href: "/mentor/apply" },
  { label: "Host a Competition", href: "/host" },
  { label: "Help Center", href: "/help" },
  { label: "FAQs", href: "/faqs" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Refund Policy", href: "/refunds" },
];

export const homeFaqs = [
  {
    q: "What can I do without paying?",
    a: "Guests can browse every listing, announcement and article. Enrollment, registration, practice and payments open after you sign in.",
  },
  {
    q: "When do I need to sign in?",
    a: "Sign in to enroll, register, attempt a test, book a mentor or save your progress.",
  },
  {
    q: "Can I open a listing before I sign in?",
    a: "Yes. Guests can read every listing. Sign in to enroll, register, practise or book.",
  },
  {
    q: "How do Learn, Practice, Compete and Resources work?",
    a: "Each area opens a live hub from the catalog. Choose a subsection such as Courses or Mock Tests to search, filter and open a listing.",
  },
  {
    q: "What happens after I create an account?",
    a: "New accounts complete a short onboarding, then land on the Dashboard. Courses, bookings, registrations, results and saved listings appear inside those sections.",
  },
  {
    q: "Can I try the product without creating my own account?",
    a: "Yes. Use Continue as demo student on the login page to open a sample learner account.",
  },
  {
    q: "Where is my progress stored?",
    a: "In this demo, account and progress stay in your browser. Keep me signed in stores the session on this device until you log out.",
  },
];
