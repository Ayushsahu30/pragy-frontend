import { readAttribution } from "@/lib/attribution";
import { call } from "@/lib/auth";
import type { PlanDuration, PtPlanId } from "@/content/pt-plans";

/**
 * Address of the hidden personal coaching plans page. It is printed in the
 * brochure, so it must NEVER change (the backend's reminder email uses it too:
 * PT_PLANS_PATH in access-reminders.service.ts).
 */
export const PT_PLANS_PATH = "/coaching-plans/xbddw8c64heb";

/** The product the backend sells for a plan and duration, e.g. "pt-2027-hero-3m". */
export const ptProductSlug = (planId: PtPlanId, duration: PlanDuration) => `pt-2027-${planId}-${duration}`;

/** What a plan costs right now, from the backend. */
export type PtPlanPrice = {
  slug: string;
  pricePaise: number;
  /** Shown crossed out while the offer runs. */
  normalPricePaise: number | null;
  /** All Diamond places are taken. */
  full: boolean;
};

/** offerEndsAt: set only while the offer runs. */
export type PtOffer = { plans: PtPlanPrice[]; offerEndsAt: string | null };

export const isPtProduct = (slug: string) => slug.startsWith("pt-");

/** The form's choices. The backend accepts exactly these words (pt.dto.ts there). */
export const improveOptions = [
  "Jawline",
  "Face fat",
  "Skin",
  "Hair and beard",
  "Eye area",
  "Body and fitness",
  "Posture",
  "Style",
  "Overall appearance",
] as const;
export const bodyGoals = ["Lose fat", "Build muscle", "Both", "Stay as I am"] as const;
export const trainingOptions = ["Not yet", "1 to 3 days a week", "4 or more days"] as const;
export const startOptions = ["Right away", "Soon, I’m comparing options", "Just exploring for now"] as const;

/** Step 1 of the form. */
export type PtApplication = {
  name: string;
  age: number;
  email: string;
  /** With the country code, e.g. "+919876543210". */
  phone: string;
  heightCm: number;
  weightKg: number;
  improve: string[];
};

/** Step 2 of the form: everything but the budget is optional. */
export type PtDetails = {
  token: string;
  concern?: string;
  bodyGoal?: string;
  training?: string;
  healthNote?: string;
  startWhen?: string;
  /** Can spend ₹5,000 or more a month (₹10,000 before the new plans of 28 Dec 2026). */
  budgetOk: boolean;
};

export const ptApi = {
  /** The coaching plans' prices, as they are charged now. */
  plans: () => call<PtOffer>("/pt/plans"),

  /** Saves step 1. No login needed. The token is for adding step 2 to it. */
  apply: (application: PtApplication) =>
    call<{ id: string; token: string }>("/pt/leads", {
      method: "POST",
      body: JSON.stringify({ ...application, attribution: readAttribution() }),
    }),

  /** Adds the step 2 answers. */
  addDetails: (details: PtDetails) =>
    call<{ ok: true }>("/pt/leads/details", { method: "POST", body: JSON.stringify(details) }),
};
