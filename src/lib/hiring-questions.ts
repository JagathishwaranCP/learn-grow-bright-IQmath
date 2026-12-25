import { hiringRound } from "@/lib/hiring-data";
import { mockTests, skillQuestions, type ChoiceQuestion } from "@/lib/questions";

function take(questions: ChoiceQuestion[], count: number) {
  return questions.slice(0, count);
}

const cloudQuestions: ChoiceQuestion[] = [
  {
    id: "cl1",
    prompt: "A region in cloud computing is mainly:",
    options: ["A colour theme", "A geographic area with data centres", "A password policy", "A CSS unit"],
    answer: 1,
    hint: "Think of where machines actually run.",
    solution: "A region is a geographic area that groups data centres.",
    topic: "cloud",
    difficulty: "Easy",
  },
  {
    id: "cl2",
    prompt: "Object storage is best suited to:",
    options: ["CPU registers", "Files and backups as objects", "Keyboard input", "DNS only"],
    answer: 1,
    hint: "It stores blobs, not block disks.",
    solution: "Object storage keeps files and backups as objects with keys.",
    topic: "cloud",
    difficulty: "Easy",
  },
  {
    id: "cl3",
    prompt: "A load balancer mainly:",
    options: ["Encrypts disks", "Spreads traffic across instances", "Writes CSS", "Creates user accounts"],
    answer: 1,
    hint: "It sits in front of servers.",
    solution: "A load balancer distributes incoming requests.",
    topic: "cloud",
    difficulty: "Medium",
  },
  {
    id: "cl4",
    prompt: "Infrastructure as code means:",
    options: [
      "Drawing servers by hand each time",
      "Defining infrastructure in versioned files",
      "Storing passwords in a wiki",
      "Disabling monitoring",
    ],
    answer: 1,
    hint: "The same files can recreate the setup.",
    solution: "Infrastructure is declared in files that can be reviewed and reused.",
    topic: "cloud",
    difficulty: "Medium",
  },
  {
    id: "cl5",
    prompt: "A private subnet is typically used for:",
    options: ["Public marketing pages only", "Resources that should not be reached from the internet", "Browser tabs", "Font files"],
    answer: 1,
    hint: "Public and private networks are separated.",
    solution: "Private subnets keep internal resources off the public internet.",
    topic: "cloud",
    difficulty: "Medium",
  },
  {
    id: "cl6",
    prompt: "Autoscaling is used to:",
    options: ["Keep a fixed single server", "Add or remove capacity with demand", "Delete logs", "Rename a domain"],
    answer: 1,
    hint: "Capacity should follow load.",
    solution: "Autoscaling grows or shrinks capacity as demand changes.",
    topic: "cloud",
    difficulty: "Easy",
  },
  {
    id: "cl7",
    prompt: "Least privilege for a cloud role means:",
    options: [
      "Give every user admin rights",
      "Grant only the permissions needed for the job",
      "Share one root password",
      "Turn off authentication",
    ],
    answer: 1,
    hint: "Start from the minimum access.",
    solution: "Least privilege grants only the actions a role needs.",
    topic: "cloud",
    difficulty: "Hard",
  },
  {
    id: "cl8",
    prompt: "A health check on a service is used to:",
    options: ["Change the site theme", "Detect instances that should stop receiving traffic", "Compress images", "Write unit tests"],
    answer: 1,
    hint: "Unhealthy instances should leave the pool.",
    solution: "Health checks tell the platform which instances can take traffic.",
    topic: "cloud",
    difficulty: "Hard",
  },
];

function aptitudeBank() {
  return [
    ...(skillQuestions["percentages"] ?? []),
    ...(skillQuestions["logical-puzzles"] ?? []),
    ...(skillQuestions["reading-comprehension"] ?? []),
  ];
}

export function hiringRoundQuestions(trackSlug: string, roundId: string): ChoiceQuestion[] {
  const round = hiringRound(trackSlug, roundId);
  if (!round || round.kind !== "test") return [];

  if (roundId === "aptitude") return take(aptitudeBank(), round.questions);

  if (trackSlug === "cloud-engineer-track") {
    if (roundId === "cloud-mcq") return take(cloudQuestions, round.questions);
    if (roundId === "problem-solving") {
      return take([...(mockTests["coding-mcq-sprint"]?.questions ?? []), ...cloudQuestions], round.questions);
    }
  }

  if (trackSlug === "software-engineer-track") {
    if (roundId === "technical-mcq") return skillQuestions["software-engineer-track"] ?? [];
    if (roundId === "problem-solving") return mockTests["coding-mcq-sprint"]?.questions ?? [];
  }

  if (trackSlug === "analyst-track") {
    if (roundId === "caselets") return skillQuestions["analyst-track"] ?? [];
    if (roundId === "problem-solving") {
      return take(
        [...(skillQuestions["analyst-track"] ?? []), ...(skillQuestions["percentages"] ?? [])],
        round.questions,
      );
    }
  }

  return [];
}

export function hiringRoundMinutes(trackSlug: string, roundId: string) {
  return hiringRound(trackSlug, roundId)?.minutes ?? 15;
}
