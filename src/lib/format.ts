import type { Price } from "@/content/prices";

// "en-IN" groups digits the Indian way: 1,20,000
const inr = new Intl.NumberFormat("en-IN");

/** 120000 -> "₹1,20,000" */
export function formatINR(amount: number): string {
  return `₹${inr.format(amount)}`;
}

/** The big number of a price: "₹799", or "$29" when it is charged in dollars. */
export const priceNumber = (price: Price) => (price.usd ? `$${price.usd}` : formatINR(price.amount));

/** What follows the number, e.g. "for 30 days", "+ GST", "/ month (about ₹2,600)". */
export function priceNote(price: Price): string {
  return [
    price.gst === "extra" && "+ GST",
    price.period === "month" ? "/ month" : price.period && `for ${price.period}`,
    price.usd && `(about ${formatINR(price.amount)})`,
  ]
    .filter(Boolean)
    .join(" ");
}

/** A price in a sentence, without brackets of its own: "₹799 for 30 days" or "$29 / month, about ₹2,600". */
export const formatPrice = (price: Price) =>
  `${priceNumber(price)} ${priceNote({ ...price, usd: undefined })}`.trim() + (price.usd ? `, about ${formatINR(price.amount)}` : "");

/** Shows `value`, or a visible "[placeholder]" while the client has not sent it. */
export function orPlaceholder(value: string, placeholder: string): string {
  return value.trim() ? value : `[${placeholder}]`;
}

/** "2026-12-24" -> "24 December 2026" */
export const formatDay = (day: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(day));
