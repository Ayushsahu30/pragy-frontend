import { formatPaise } from "@/lib/payments";

/**
 * What people pay: "₹250" or "Free". When the normal price is higher, it comes
 * first, crossed out.
 */
export default function WebinarPrice({
  webinar,
  crossedClass = "",
}: {
  webinar: { pricePaise: number; normalPricePaise: number | null; isFree: boolean };
  /** Look of the crossed-out price. */
  crossedClass?: string;
}) {
  // For a free webinar the normal price is saved as its price.
  const normal = webinar.isFree ? webinar.pricePaise : (webinar.normalPricePaise ?? 0);
  const pays = webinar.isFree ? 0 : webinar.pricePaise;
  return (
    <>
      {normal > pays && (
        <>
          <s className={crossedClass}>
            <span className="sr-only">Normal price </span>
            {formatPaise(normal)}
          </s>{" "}
        </>
      )}
      {webinar.isFree ? "Free" : formatPaise(pays)}
    </>
  );
}
