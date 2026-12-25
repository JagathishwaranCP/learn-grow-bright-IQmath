import type { CatalogItem } from "@/lib/catalog";
import type { ChoiceQuestion } from "@/lib/questions";

function skillItem(
  data: Omit<CatalogItem, "faqs" | "whatYouGet" | "eligibility" | "featured" | "language" | "kind" | "area" | "organiser" | "access" | "priceInr" | "mode" | "status">,
): CatalogItem {
  return {
    ...data,
    kind: "skill-topic",
    area: "practice",
    organiser: "IQmath Practice",
    access: "limited-free",
    priceInr: 0,
    mode: "online",
    status: "open",
    language: "English",
    featured: false,
    eligibility: "Open to school students, college students and working learners.",
    whatYouGet: ["Clear outcomes", "Progress you can track", "A next step after you finish"],
    faqs: [
      {
        q: "Do I need an account?",
        a: "You can browse as a guest. Sign in to start this practice set.",
      },
    ],
  };
}

function question(
  id: string,
  prompt: string,
  options: [string, string, string, string],
  answer: number,
  hint: string,
  solution: string,
  topic: string,
  difficulty: ChoiceQuestion["difficulty"],
): ChoiceQuestion {
  return { id, prompt, options, answer, hint, solution, topic, difficulty };
}

export const cloudSkillItems: CatalogItem[] = [
  skillItem({
    id: "s-cloud-architecture",
    slug: "cloud-architecture",
    title: "Cloud Architecture",
    summary: "Sample questions on regions, availability and simple cloud layouts.",
    description: "Limited free skill practice for cloud architecture basics.",
    category: "Cloud",
    level: "Medium",
    duration: "Self-paced",
    rating: 4.4,
    tags: ["cloud", "architecture"],
    banner: "from-primary to-navy",
  }),
  skillItem({
    id: "s-cloud-computing",
    slug: "cloud-computing",
    title: "Cloud computing",
    summary: "Sample questions on compute, storage and shared cloud services.",
    description: "Limited free skill practice for cloud computing basics.",
    category: "Cloud",
    level: "Easy",
    duration: "Self-paced",
    rating: 4.3,
    tags: ["cloud"],
    banner: "from-navy to-primary",
  }),
  skillItem({
    id: "s-cloud-platform",
    slug: "cloud-platform-basics",
    title: "Cloud platform basics",
    summary: "Sample questions on accounts, identities and managed services.",
    description: "Limited free skill practice for cloud platform basics.",
    category: "Cloud",
    level: "Medium",
    duration: "Self-paced",
    rating: 4.2,
    tags: ["cloud", "platform"],
    banner: "from-brand-green-ink to-navy",
  }),
  skillItem({
    id: "s-iac",
    slug: "infrastructure-as-code",
    title: "Infrastructure as code",
    summary: "Sample questions on declaring and reviewing infrastructure in files.",
    description: "Limited free skill practice for infrastructure as code.",
    category: "Cloud",
    level: "Medium",
    duration: "Self-paced",
    rating: 4.4,
    tags: ["cloud", "iac"],
    banner: "from-primary to-navy",
  }),
  skillItem({
    id: "s-terraform",
    slug: "terraform",
    title: "Terraform",
    summary: "Sample questions on plans, state and reusable infrastructure modules.",
    description: "Limited free skill practice for Terraform basics.",
    category: "Cloud",
    level: "Medium",
    duration: "Self-paced",
    rating: 4.3,
    tags: ["cloud", "terraform"],
    banner: "from-navy to-primary",
  }),
  skillItem({
    id: "s-networking",
    slug: "networking-basics",
    title: "Networking basics",
    summary: "Sample questions on subnets, routing and private access.",
    description: "Limited free skill practice for cloud networking basics.",
    category: "Cloud",
    level: "Medium",
    duration: "Self-paced",
    rating: 4.2,
    tags: ["cloud", "network"],
    banner: "from-brand-green-ink to-navy",
  }),
];

export const cloudSkillQuestions: Record<string, ChoiceQuestion[]> = {
  "cloud-architecture": [
    question("ca1", "A highly available web app usually runs:", ["On one small server only", "Across more than one failure zone", "Only in a browser tab", "Without health checks"], 1, "One machine is a single point of failure.", "Spread instances so one failure does not take the app down.", "cloud-architecture", "Easy"),
    question("ca2", "A load balancer is used to:", ["Store backups", "Send traffic to healthy instances", "Write CSS", "Create user passwords"], 1, "It sits in front of servers.", "A load balancer distributes requests across instances.", "cloud-architecture", "Easy"),
    question("ca3", "An availability zone is mainly:", ["A CSS breakpoint", "An isolated location inside a region", "A password rule", "A font family"], 1, "Regions contain smaller locations.", "Zones are isolated locations used to reduce correlated failure.", "cloud-architecture", "Medium"),
    question("ca4", "Object storage is a better fit than a local disk when you need:", ["CPU registers", "Durable files that many services can read", "Keyboard input", "A single process variable"], 1, "Think of shared files and backups.", "Object storage keeps durable files that other services can fetch.", "cloud-architecture", "Medium"),
  ],
  "cloud-computing": [
    question("cc1", "Cloud computing mainly lets a team:", ["Buy only a local USB drive", "Use remote compute and storage on demand", "Turn off the internet", "Print invoices by hand"], 1, "Resources are rented as needed.", "Teams can start and stop remote compute and storage as demand changes.", "cloud-computing", "Easy"),
    question("cc2", "A virtual machine in the cloud is:", ["A paper diagram", "A software computer with its own operating system", "A CSS class", "A spreadsheet formula"], 1, "It behaves like a computer you can log into.", "A VM is an isolated software computer with CPU, memory and a disk.", "cloud-computing", "Easy"),
    question("cc3", "Autoscaling is used to:", ["Keep one fixed server forever", "Add or remove capacity with demand", "Delete all logs", "Rename a domain"], 1, "Capacity should follow load.", "Autoscaling grows or shrinks capacity as traffic changes.", "cloud-computing", "Medium"),
    question("cc4", "A container is lighter than a virtual machine because it:", ["Has no files", "Shares the host kernel", "Cannot run processes", "Stores only images"], 1, "Containers isolate apps without a full guest OS.", "Containers share the host kernel and package the app with its dependencies.", "cloud-computing", "Medium"),
  ],
  "cloud-platform-basics": [
    question("cp1", "A cloud account is mainly used to:", ["Style a website", "Hold resources, users and billing for a team", "Print boarding passes", "Replace a keyboard"], 1, "Think of the workspace that owns the resources.", "An account groups resources, identities and billing.", "cloud-platform-basics", "Easy"),
    question("cp2", "Least privilege means a role should get:", ["Every admin action", "Only the permissions needed for the job", "A shared root password", "No authentication"], 1, "Start from the minimum access.", "Grant only the actions that role needs.", "cloud-platform-basics", "Medium"),
    question("cp3", "A managed database service usually means the provider:", ["Asks you to solder disks", "Runs backups and patching for the database engine", "Deletes your schema each night", "Disables queries"], 1, "Managed means the platform handles more operations.", "The provider operates the engine while you manage the data and access.", "cloud-platform-basics", "Medium"),
    question("cp4", "Credentials should live:", ["Inside public source code", "In a secret store, not in the application repository", "On a sticky note", "In a screenshot"], 1, "Code can leak.", "Keep secrets in a store that applications can read at runtime.", "cloud-platform-basics", "Hard"),
  ],
  "infrastructure-as-code": [
    question("ia1", "Infrastructure as code means infrastructure is:", ["Drawn by hand each time", "Defined in versioned files", "Stored only in chat", "Disabled during deploys"], 1, "The same files can recreate the setup.", "Teams review and reuse files that declare the infrastructure.", "infrastructure-as-code", "Easy"),
    question("ia2", "Keeping infrastructure files in version control helps you:", ["Hide every change", "See who changed a resource and roll back", "Skip reviews", "Avoid naming resources"], 1, "History is the point of version control.", "Git history shows changes and lets you restore a previous definition.", "infrastructure-as-code", "Easy"),
    question("ia3", "A plan step is useful because it:", ["Deletes production immediately", "Shows the changes before they are applied", "Turns off logging", "Creates a new logo"], 1, "Review before apply.", "A plan lists the create, update and delete actions before apply.", "infrastructure-as-code", "Medium"),
    question("ia4", "Drift means the live resources:", ["Always match the files", "No longer match the declared files", "Have no names", "Cannot be listed"], 1, "Someone or something changed the live setup.", "Drift is a difference between declared files and live resources.", "infrastructure-as-code", "Hard"),
  ],
  terraform: [
    question("tf1", "Terraform state is used to:", ["Store CSS themes", "Remember which real resources match the configuration", "Play videos", "Hash passwords"], 1, "State maps config to live resources.", "State records the resources Terraform manages.", "terraform", "Easy"),
    question("tf2", "A Terraform module is mainly:", ["A browser tab", "A reusable group of configuration", "A type of password", "A monitoring alert"], 1, "Modules package repeated infrastructure.", "A module groups resources so the same pattern can be reused.", "terraform", "Easy"),
    question("tf3", "terraform plan should be read before apply because it:", ["Publishes a blog", "Shows the intended changes", "Deletes the state file", "Creates a domain"], 1, "Plan is a preview.", "The plan lists resources that will be added, changed or destroyed.", "terraform", "Medium"),
    question("tf4", "Remote state is preferred for a team because:", ["Each laptop can keep a private copy forever", "The team shares one record of managed resources", "It removes the need for reviews", "It disables locking"], 1, "Shared state avoids conflicting applies.", "Remote state lets the team work from one record, often with locking.", "terraform", "Hard"),
  ],
  "networking-basics": [
    question("nb1", "A private subnet is typically used for:", ["Public marketing pages only", "Resources that should not be reached from the internet", "Browser tabs", "Font files"], 1, "Public and private networks are separated.", "Private subnets keep internal resources off the public internet.", "networking-basics", "Easy"),
    question("nb2", "A security group or firewall rule mainly:", ["Chooses a page font", "Allows or blocks traffic to a resource", "Creates a logo", "Compresses images"], 1, "It controls who can connect.", "Network rules decide which traffic can reach a resource.", "networking-basics", "Easy"),
    question("nb3", "DNS is used to:", ["Encrypt a disk", "Map a name to an address", "Compile code", "Charge a card"], 1, "People remember names more easily than addresses.", "DNS translates a hostname into an address the network can use.", "networking-basics", "Medium"),
    question("nb4", "A NAT gateway is commonly used so private instances can:", ["Accept all inbound internet traffic", "Reach the internet without being publicly addressed", "Disable routing", "Host a public website directly"], 1, "Outbound access without a public address.", "Private instances can make outbound requests through NAT.", "networking-basics", "Hard"),
  ],
};
