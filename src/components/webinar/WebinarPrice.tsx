import { formatPaise } from "@/lib/payments";

/** "₹500", or for a free webinar the normal price crossed out and "Free". */
export default function WebinarPrice({
  webinar,
  crossedClass = "",
}: {
  webinar: { pricePaise: number; isFree: boolean };
  /** Look of the crossed-out price. */
  crossedClass?: string;
}) {
  if (!webinar.isFree) return <>{formatPaise(webinar.pricePaise)}</>;
  return (
    <>
      {webinar.pricePaise > 0 && (
        <>
          <s className={crossedClass}>
            <span className="sr-only">Normal price </span>
            {formatPaise(webinar.pricePaise)}
          </s>{" "}
        </>
      )}
      Free
    </>
  );
}
