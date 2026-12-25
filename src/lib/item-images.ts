const fallbackImage = "/home/hero-learners.jpg";

const slugImages: Record<string, string> = {
  "algebra-foundations": "/topics/algebra-foundations.jpg",
  "aptitude-campus-ready": "/topics/aptitude-campus-ready.jpg",
  "python-problem-solving": "/topics/python-problem-solving.jpg",
  "data-interpretation-lab": "/topics/data-interpretation-lab.jpg",
  "olympiad-math-studio": "/topics/olympiad-math-studio.jpg",
  "live-quant-clinic": "/topics/live-quant-clinic.jpg",
  "weekend-interview-workshop": "/topics/weekend-interview-workshop.jpg",
  "recorded-excel-for-analysts": "/topics/recorded-excel-for-analysts.jpg",
  "ananya-shah": "/topics/ananya-shah.jpg",
  "rohan-mehta": "/topics/rohan-mehta.jpg",
  percentages: "/topics/percentages.jpg",
  "logical-puzzles": "/topics/logical-puzzles.jpg",
  "reading-comprehension": "/topics/reading-comprehension.jpg",
  "campus-aptitude-mock": "/topics/campus-aptitude-mock.jpg",
  "coding-mcq-sprint": "/topics/coding-mcq-sprint.jpg",
  "cloud-engineer-track": "/topics/cloud-engineer-track.jpg",
  "software-engineer-track": "/topics/software-engineer-track.jpg",
  "analyst-track": "/topics/analyst-track.jpg",
  "technical-interview": "/topics/technical-interview.jpg",
  "hr-interview": "/topics/hr-interview.jpg",
  "iqmath-open-quant": "/topics/iqmath-open-quant.jpg",
  "logic-sprint": "/topics/logic-sprint.jpg",
  "brightpath-build-weekend": "/topics/brightpath-build-weekend.jpg",
  "college-quant-league": "/topics/college-quant-league.jpg",
  "how-to-read-a-di-set": "/topics/how-to-read-a-di-set.jpg",
  "resume-bullets-that-show-proof": "/topics/resume-bullets-that-show-proof.jpg",
  "two-sum-pairs": "/topics/two-sum-pairs.jpg",
  "balanced-brackets": "/topics/balanced-brackets.jpg",
  "classic-student": "/topics/classic-student.jpg",
  "compact-fresher": "/topics/compact-fresher.jpg",
  "pro-two-column": "/topics/pro-two-column.jpg",
};

const topicPool = Object.values(slugImages);

export const kindImages: Record<string, string> = {
  course: "/topics/algebra-foundations.jpg",
  "live-course": "/topics/live-quant-clinic.jpg",
  workshop: "/topics/weekend-interview-workshop.jpg",
  mentorship: "/topics/ananya-shah.jpg",
  "skill-topic": "/topics/logical-puzzles.jpg",
  "mock-test": "/topics/campus-aptitude-mock.jpg",
  "hiring-track": "/topics/software-engineer-track.jpg",
  "mock-interview": "/topics/technical-interview.jpg",
  competition: "/topics/iqmath-open-quant.jpg",
  hackathon: "/topics/brightpath-build-weekend.jpg",
  campus: "/topics/college-quant-league.jpg",
  article: "/topics/how-to-read-a-di-set.jpg",
  coding: "/topics/two-sum-pairs.jpg",
  "resume-template": "/topics/classic-student.jpg",
};

const hrefImages: { prefix: string; image: string }[] = [
  { prefix: "/learn/courses", image: "/topics/algebra-foundations.jpg" },
  { prefix: "/learn/live", image: "/topics/live-quant-clinic.jpg" },
  { prefix: "/learn/workshops", image: "/topics/weekend-interview-workshop.jpg" },
  { prefix: "/learn/mentorships", image: "/topics/ananya-shah.jpg" },
  { prefix: "/learn", image: "/topics/aptitude-campus-ready.jpg" },
  { prefix: "/practice/skills", image: "/topics/logical-puzzles.jpg" },
  { prefix: "/practice/coding", image: "/topics/two-sum-pairs.jpg" },
  { prefix: "/practice/tests", image: "/topics/campus-aptitude-mock.jpg" },
  { prefix: "/practice/hiring", image: "/topics/software-engineer-track.jpg" },
  { prefix: "/practice/interviews", image: "/topics/technical-interview.jpg" },
  { prefix: "/practice", image: "/topics/percentages.jpg" },
  { prefix: "/compete/competitions", image: "/topics/iqmath-open-quant.jpg" },
  { prefix: "/compete/hackathons", image: "/topics/brightpath-build-weekend.jpg" },
  { prefix: "/compete/campus", image: "/topics/college-quant-league.jpg" },
  { prefix: "/compete", image: "/topics/logic-sprint.jpg" },
  { prefix: "/resources/articles", image: "/topics/how-to-read-a-di-set.jpg" },
  { prefix: "/resources/resume", image: "/topics/classic-student.jpg" },
  { prefix: "/resources", image: "/topics/reading-comprehension.jpg" },
];

function hashSlug(slug: string) {
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

export function imageForKind(kind: string) {
  return kindImages[kind] ?? fallbackImage;
}

export function imageForItem(item: { slug: string; kind: string }) {
  const mapped = slugImages[item.slug];
  if (mapped) return mapped;
  const fallback = topicPool[hashSlug(item.slug) % topicPool.length];
  return fallback ?? imageForKind(item.kind);
}

export function imageForHref(href: string) {
  const match = hrefImages
    .toSorted((left, right) => right.prefix.length - left.prefix.length)
    .find((entry) => href === entry.prefix || href.startsWith(`${entry.prefix}/`));
  return match?.image ?? fallbackImage;
}
