import type { Price } from "@/content/prices";
import { priceNote, priceNumber } from "@/lib/format";

/**
 * A big price with its small notes next to it, e.g. "$29 / month (about ₹2,600)"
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
  const notes = priceNote(price);
  return (
    <span className="flex flex-wrap items-end gap-x-2 gap-y-1">
      <span className={`font-serif ${size} font-medium leading-none`}>{priceNumber(price)}</span>
      {notes && <span className={`pb-1.5 text-base ${noteClass}`}>{notes}</span>}
    </span>
  );
}
