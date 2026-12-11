import type { Price } from "@/content/prices";

// "en-IN" groups digits the Indian way: 1,20,000
const inr = new Intl.NumberFormat("en-IN");

/** 120000 -> "₹1,20,000" */
export function formatINR(amount: number): string {
  return `₹${inr.format(amount)}`;
}

/** Price with its GST note, e.g. "₹999 + GST" or "₹2,600 (approx.) / month". */
export function formatPrice(price: Price): string {
  const amount = `${formatINR(price.amount)}${price.approx ? " (approx.)" : ""}`;
  const gst = price.gst === "extra" ? " + GST" : "";
  return `${amount}${gst}${price.period ? " / month" : ""}`;
}

/** Shows `value`, or a visible "[placeholder]" while the client has not sent it. */
export function orPlaceholder(value: string, placeholder: string): string {
  return value.trim() ? value : `[${placeholder}]`;
}
