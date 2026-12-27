/**
 * Every price shown on the website lives in this one file.
 * Source: "Pragy Looksmaxing Brochure".
 *
 * Change a number here and it updates on every page that shows it.
 *
 * Pragy sells as an individual and is not registered for GST, so no price
 * mentions GST: the amount shown is the full amount paid. If he registers for
 * GST later, set `gst` to change how a price is written:
 *   "extra"     -> "₹999 + GST"
 *   "included"  -> "₹15,000" (pages add "Includes GST.")
 *   left out    -> "₹799"
 *
 * Note: from Phase 4 the backend also needs these amounts, because the
 * backend (not the browser) decides what a customer pays. Keep both in sync.
 */

export type Price = {
  amount: number;
  gst?: "extra" | "included";
  /** Charged in dollars: shown first, with the rupee amount as "about ₹2,600". */
  usd?: number;
  /** "month" = renews every month ("/ month"); "30 days" = one payment, no renewal ("for 30 days"). */
  period?: "month" | "30 days";
};

/** What Skool charges for the video course and community, in US dollars a month. */
export const skoolPriceUsd = 29;

export const prices = {
  // Shown while no webinar is scheduled, and filled in for a new one. Each webinar has its own price (Admin → Webinars).
  webinar: { amount: 599 },
  pdfCourse: { amount: 799, period: "30 days" }, // paid once, does not renew
  // Charged by Skool: $29 a month (set 11 Dec 2026). ₹2,600 is only a guide.
  videoCourse: { amount: 2600, usd: skoolPriceUsd, period: "month" },
  teamCall: { amount: 999 },
  consultation: { amount: 4499 },
} satisfies Record<string, Price>;

/** Value of the Skool community bonus that comes with every PT plan. */
export const skoolBonusValuePerMonth = 2600;

export type PlanDuration = "1m" | "3m" | "6m";

export const planDurations: { id: PlanDuration; label: string; months: number }[] = [
  { id: "1m", label: "1 month", months: 1 },
  { id: "3m", label: "3 months", months: 3 },
  { id: "6m", label: "6 months", months: 6 },
];

/**
 * Personal training plans. These prices are NOT shown on the public pages;
 * they appear only on the hidden plans page linked from the brochure.
 * (The brochure says "GST included"; on the site the price is simply the full amount.)
 */
export const ptPlans: {
  id: "premium" | "elite" | "diamond";
  name: string;
  prices: Record<PlanDuration, number>;
}[] = [
  { id: "premium", name: "Premium", prices: { "1m": 14999, "3m": 34999, "6m": 59999 } },
  { id: "elite", name: "Elite", prices: { "1m": 19999, "3m": 45999, "6m": 79999 } },
  { id: "diamond", name: "Diamond", prices: { "1m": 29999, "3m": 69999, "6m": 129999 } },
];
