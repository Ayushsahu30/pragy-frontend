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
