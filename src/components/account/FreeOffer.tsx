import Link from "next/link";
import OutboundButton from "@/components/tracking/OutboundButton";
import { buttonClass, Eyebrow } from "@/components/ui";
import { prices } from "@/content/prices";
import { site } from "@/content/site";
import type { Offer, VaultKind } from "@/lib/account";
import { formatINR, formatPrice } from "@/lib/format";

/** The button of an offer: the Guidebook page, or the community on Skool (counted). */
export function OfferButton({ offer, className = "" }: { offer: Offer; className?: string }) {
  return offer === "guidebook" ? (
    <Link href="/pdf-course" className={buttonClass("dark", className)}>
      Get the Guidebook · {formatINR(prices.pdfCourse.amount)}
    </Link>
  ) : (
    <OutboundButton href={site.skoolUrl} target="skool" variant="join" className={className}>
      Join the Community
    </OutboundButton>
  );
}

/**
 * The box under a free file: what to get next. The backend picks the offer,
 * so people never see one for something they already have.
 */
export default function FreeOffer({ offer, kind, finished = false }: { offer: Offer; kind: VaultKind; finished?: boolean }) {
  const guidebook = offer === "guidebook";
  return (
    <aside
      aria-label={guidebook ? "The Acenshun Guidebook" : "The Acenshun community"}
      className="flex w-full max-w-[1000px] flex-col gap-5 rounded-3xl bg-peach px-6 py-7 md:flex-row md:items-center md:gap-10 md:px-9 md:py-8"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Eyebrow className="text-rust-dark">
          {finished ? "You finished it" : guidebook ? "The Acenshun Guidebook" : "The Acenshun community"}
        </Eyebrow>
        <h2 className="m-0 font-serif text-[clamp(32px,3.4vw,38px)] font-medium leading-[1.08]">
          {!guidebook && kind === "video" ? "This is one lesson of 40+." : "Want to go deeper?"}
        </h2>
        <p className="m-0 text-ink-soft">
          {guidebook
            ? "The Acenshun Guidebook takes you through skin, hair, face and body, step by step."
            : "Video lessons on skin, hair, jawline, body, posture and style. Ask your questions when you get stuck."}
        </p>
      </div>
      <div className="flex flex-none flex-col gap-2 text-center">
        <OfferButton offer={offer} />
        <p className="m-0 text-[13px] text-ink-soft">
          {guidebook ? "30 days of reading, one payment" : `${formatPrice(prices.videoCourse)}, on Skool`}
        </p>
      </div>
    </aside>
  );
}
