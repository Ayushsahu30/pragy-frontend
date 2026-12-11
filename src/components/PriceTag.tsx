import type { Price } from "@/content/prices";
import { formatINR } from "@/lib/format";

/**
 * A big price with its small notes next to it, e.g. "₹2,600 (approx.) / month"
 * or "₹999 + GST". `size` is the big number's text size class.
 */
export default function PriceTag({
  price,
  size = "text-[68px]",
  noteClass = "text-ink-soft",
}: {
  price: Price;
  size?: string;
  noteClass?: string;
}) {
  const notes = [price.approx && "(approx.)", price.gst === "extra" && "+ GST", price.period && "/ month"]
    .filter(Boolean)
    .join(" ");
  return (
    <span className="flex flex-wrap items-end gap-x-2 gap-y-1">
      <span className={`font-serif ${size} font-medium leading-none`}>{formatINR(price.amount)}</span>
      {notes && <span className={`pb-1.5 text-base ${noteClass}`}>{notes}</span>}
    </span>
  );
}
