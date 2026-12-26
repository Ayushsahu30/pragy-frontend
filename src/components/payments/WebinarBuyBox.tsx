"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PromoCodeField from "@/components/payments/PromoCodeField";
import FreeSeatForm from "@/components/webinar/FreeSeatForm";
import WebinarPrice from "@/components/webinar/WebinarPrice";
import WebinarSeat from "@/components/webinar/WebinarSeat";
import { buttonClass } from "@/components/ui";
import { prices } from "@/content/prices";
import { site } from "@/content/site";
import { ApiError } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { checkout, formatIST, formatPaise, type MyWebinar, type NextWebinar, paymentsApi, type PromoPreview } from "@/lib/payments";
import { useSession } from "@/lib/session";

/** `seat`: the person's upcoming seat (in this or another session), if any. */
type Loaded = { webinar: NextWebinar | null; owned: boolean; seat: MyWebinar | null };

/**
 * The webinar's price box: the next session from the backend, and buying it.
 * Access is given by the backend only after Razorpay confirms the payment.
 * A free webinar shows a short form instead: no login, no payment.
 */
export default function WebinarBuyBox() {
  const router = useRouter();
  const session = useSession();
  const signedIn = session.status === "signed-in";

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [promo, setPromo] = useState<PromoPreview | null>(null);

  // The next webinar, and whether this user already has a seat in it.
  useEffect(() => {
    if (session.status === "loading") return;
    let current = true;
    Promise.all([
      paymentsApi.nextWebinar(),
      signedIn
        ? paymentsApi.myWebinars(true).catch(() => ({ webinars: [] as MyWebinar[] }))
        : Promise.resolve({ webinars: [] as MyWebinar[] }),
    ]).then(
      ([next, mine]) => {
        if (!current) return;
        const webinar = next.webinar;
        const seat = (webinar && mine.webinars.find((w) => w.id === webinar.id)) || mine.webinars[0] || null;
        setLoaded({ webinar, owned: Boolean(webinar && mine.webinars.some((w) => w.id === webinar.id)), seat });
      },
      () => current && setLoaded({ webinar: null, owned: false, seat: null }),
    );
    return () => {
      current = false;
    };
  }, [session.status, signedIn]);

  async function buy(webinar: NextWebinar) {
    setMessage("");
    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent("/webinar")}`);
      return;
    }
    setBusy(true);
    try {
      const details = await paymentsApi.startWebinarOrder(webinar.id, promo?.code);
      const outcome = await checkout(details, site.name);
      if (outcome.result === "paid") {
        router.push(`/payment/success?order=${encodeURIComponent(outcome.orderId)}`);
        return;
      }
      if (outcome.result === "failed") {
        router.push(`/payment/failed?product=webinar&reason=${encodeURIComponent(outcome.reason)}`);
        return;
      }
      setMessage("Payment not completed. You can try again whenever you are ready.");
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : "We couldn't open the payment window. Please try again.");
    }
    setBusy(false);
  }

  const webinar = loaded?.webinar ?? null;
  const free = Boolean(webinar?.isFree);

  return (
    <>
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">Webinar seat</span>
      <span className="min-h-[68px] font-serif text-[68px] font-medium leading-none">
        {/* Nothing until it is loaded, so a free webinar never shows a price first. */}
        {webinar ? (
          <WebinarPrice webinar={webinar} crossedClass="mr-2 text-[44px] text-ink-soft decoration-2" />
        ) : (
          loaded && formatINR(prices.webinar.amount)
        )}
      </span>
      <hr className="m-0 border-0 border-t border-line" />

      {!loaded ? (
        <p className="m-0 text-[15px] text-ink-soft">Checking the next date…</p>
      ) : webinar ? (
        <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[15px] text-ink-soft">
          <li>
            <strong className="font-semibold text-ink">{webinar.title}</strong>
          </li>
          <li>
            Next session: <strong className="font-semibold text-ink">{formatIST(webinar.startsAt)}</strong> (
            {webinar.durationMinutes} minutes)
          </li>
          {!free && <li>Non-refundable, unless the webinar is cancelled.</li>}
        </ul>
      ) : (
        <p className="m-0 text-[15px] text-ink-soft">
          The next date will be announced soon. Follow{" "}
          <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">
            @{site.instagram.handle}
          </a>{" "}
          to hear first.
        </p>
      )}

      {message && (
        <p role="alert" className="m-0 rounded-2xl bg-cream p-3.5 text-sm text-rust-dark">
          {message}
        </p>
      )}

      {loaded?.owned && loaded.seat ? (
        <WebinarSeat webinar={loaded.seat} className="mt-2 border-ink" />
      ) : webinar && free ? (
        <FreeSeatForm key={webinar.id} webinar={webinar} />
      ) : webinar ? (
        <>
          {signedIn && (
            <PromoCodeField product="webinar" webinarId={webinar.id} applied={promo} onChange={setPromo} />
          )}
          <button
            type="button"
            onClick={() => buy(webinar)}
            disabled={busy || session.status === "loading"}
            className={buttonClass("dark", "mt-2 cursor-pointer self-stretch border-0 font-sans disabled:opacity-60")}
          >
            {busy
              ? "Opening payment…"
              : signedIn
                ? `Book my seat · ${formatPaise(promo ? promo.amountPaise : webinar.pricePaise)}`
                : "Log in to book my seat"}
          </button>
        </>
      ) : (
        <button type="button" disabled className={buttonClass("dark", "mt-2 self-stretch border-0 font-sans opacity-60")}>
          Coming soon
        </button>
      )}
      {webinar && !free && !loaded?.owned && (
        <span className="text-center text-sm text-ink-soft">Secure payment by Razorpay: UPI, cards and netbanking.</span>
      )}
    </>
  );
}
