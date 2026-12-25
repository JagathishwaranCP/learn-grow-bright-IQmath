import type { PlanId } from "@/lib/session";

export interface PlanOffer {
  id: PlanId;
  name: string;
  monthly: number;
  yearly: number;
  summary: string;
  access: string;
  features: string[];
}

export const planOffers: PlanOffer[] = [
  {
    id: "free",
    name: "Base",
    monthly: 0,
    yearly: 0,
    summary: "Start with the core learning workspace and limited practice.",
    access: "Browse every section. Practice, mock tests and placement prep stay on monthly limits.",
    features: [
      "Account Center, Learning Hub and Resource Center",
      "20 skill assessment questions a day",
      "3 mock tests a month",
      "1 placement prep track a month",
      "Basic resume templates",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 499,
    yearly: 3999,
    summary: "Remove the practice limits and open the paid study tools.",
    access: "Unlimited practice, coding, mock tests and placement prep. Intermediate and higher comfort levels unlock.",
    features: [
      "Everything in Base",
      "Unlimited skill assessments, coding lab and mock tests",
      "Unlimited placement prep tracks",
      "Premium resume templates",
      "Intermediate, Advanced and Expert comfort levels",
    ],
  },
  {
    id: "pro-plus",
    name: "Premium",
    monthly: 799,
    yearly: 6999,
    summary: "Add interview and career extras on top of Pro access.",
    access: "Pro access plus mock interviews and paid course checkout without a separate unlock.",
    features: [
      "Everything in Pro",
      "Mock interviews included",
      "Paid courses and live sessions included",
      "Premium articles without the monthly cap",
      "Career extras stay unlocked while Premium is active",
    ],
  },
];

export function planLabel(plan: PlanId | undefined) {
  if (plan === "pro-plus") return "Premium";
  if (plan === "pro") return "Pro";
  return "Base";
}

export function hasPaidPlan(plan: PlanId | undefined) {
  return plan === "pro" || plan === "pro-plus";
}

export function hasPlusPlan(plan: PlanId | undefined) {
  return plan === "pro-plus";
}

export function isPlanId(value: string): value is PlanId {
  return value === "free" || value === "pro" || value === "pro-plus";
}
