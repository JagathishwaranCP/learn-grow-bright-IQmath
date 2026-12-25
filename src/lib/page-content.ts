export interface ContentSection {
  heading: string;
  body: string;
}

export interface ContentPageData {
  title: string;
  intro: string;
  sections: ContentSection[];
}

export const pageContent = {
  about: {
    title: "About IQmath Technologies",
    intro:
      "IQmath Technologies is a learning and competition platform for school students, college students and working learners.",
    sections: [
      {
        heading: "What you can do here",
        body: "Learn with courses and mentors, practise with drills, coding and mocks, compete in challenges, and use articles and resume templates.",
      },
      {
        heading: "How access works",
        body: "Guests can browse every listing. Sign in to enroll, register, attempt, book or save progress.",
      },
      {
        heading: "Who it is for",
        body: "School learners building foundations, college students preparing for campus hiring, and professionals who want structured practice.",
      },
    ],
  },
  help: {
    title: "Help Center",
    intro: "Find answers for browsing, accounts, practice limits and sample payments.",
    sections: [
      {
        heading: "Browsing",
        body: "Open Learn, Practice, Compete or Resources, then use search and filters. Each listing has details, dates and a next action.",
      },
      {
        heading: "Accounts",
        body: "Create an account with email and password. After sign-in you can enroll, register, attempt tests, book mentors and keep a dashboard.",
      },
      {
        heading: "Limits and payments",
        body: "Free practice and mock tests have daily or monthly limits. Paid checkout is simulated until Razorpay keys are connected.",
      },
    ],
  },
  careers: {
    title: "Careers",
    intro: "Open roles will be published here. Until hiring starts, you can still register interest after signing in.",
    sections: [
      {
        heading: "How hiring will work",
        body: "Each role will list the team, location and how to apply. Applications stay in your account once a live hiring flow is connected.",
      },
    ],
  },
  terms: {
    title: "Terms",
    intro: "These demo terms explain how the current site works until approved legal copy is published.",
    sections: [
      {
        heading: "Accounts",
        body: "You are responsible for the email and password you use. Demo accounts are for trying the product.",
      },
      {
        heading: "Paid items",
        body: "Paid buttons currently simulate checkout. Live billing starts only after payment keys and approved terms are in place.",
      },
    ],
  },
  privacy: {
    title: "Privacy",
    intro: "This demo stores account and progress data in your browser.",
    sections: [
      {
        heading: "What is stored",
        body: "Name, email, password hash, profile fields, enrollments, registrations, bookings, results and saved listings stay in local browser storage.",
      },
      {
        heading: "What is not sent",
        body: "This demo does not send your account data to a live database. A published privacy policy will replace this page before launch.",
      },
    ],
  },
  refunds: {
    title: "Refund policy",
    intro: "Paid items will include a written refund window before checkout.",
    sections: [
      {
        heading: "Current demo",
        body: "Upgrade and paid enroll buttons do not charge a card. Live refunds need Razorpay keys and the approved policy text.",
      },
      {
        heading: "When payments go live",
        body: "The refund window, eligible items and contact path will be shown on the listing and at checkout.",
      },
    ],
  },
} as const satisfies Record<string, ContentPageData>;

export const careerRoles = [
  {
    id: "career-content",
    title: "Learning content associate",
    team: "Learn",
    location: "Remote, India",
    summary: "Help turn sample lessons into reviewed course outlines.",
  },
  {
    id: "career-support",
    title: "Learner support specialist",
    team: "Support",
    location: "Remote, India",
    summary: "Answer account, enrollment and practice questions.",
  },
];
