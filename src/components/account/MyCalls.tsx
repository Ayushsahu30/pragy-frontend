"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CallChangeButton from "@/components/account/CallChangeButton";
import { buttonClass, Eyebrow } from "@/components/ui";
import { prices } from "@/content/prices";
import { site } from "@/content/site";
import { type CallProduct, callNames, callPages, callsApi, formatCallTime, formatDay, type MyCall } from "@/lib/calls";
import { formatDate } from "@/lib/account";
import { formatINR } from "@/lib/format";
import { PT_PLANS_PATH } from "@/lib/pt";

const card = "rounded-3xl border border-line bg-white p-6";

const offers: Record<CallProduct, { eyebrow: string; title: string; note: string; cta: string }> = {
  "team-call": {
    eyebrow: `Discovery session · ${formatINR(prices.teamCall.amount)}`,
    title: "With our team",
    note: "100% refundable if you don’t join a programme.",
    cta: `Book ${formatINR(prices.teamCall.amount)} call`,
  },
  consultation: {
    eyebrow: `Private consultation · ${formatINR(prices.consultation.amount)}`,
    title: `With ${site.trainerName}`,
    note: "Non-refundable. Pick your time slot, then pay.",
    cta: "Book a private session",
  },
};

const isCancelled = (c: MyCall) => c.refunded || c.status === "CANCELLED";

export type MyCallsState = { calls: MyCall[] | null; now: number; refresh: () => void };

/** Loads the user's calls; shared by "Book a call" and "My calls". */
export function useMyCalls(enabled: boolean): MyCallsState {
  const [loaded, setLoaded] = useState<{ calls: MyCall[] | null; now: number }>({ calls: null, now: 0 });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    callsApi.mine().then(
      // "now" is when the list was loaded, to tell past calls from upcoming ones.
      (r) => setLoaded({ calls: r.calls, now: Date.now() }),
      () => setLoaded((l) => ({ calls: l.calls ?? [], now: Date.now() })),
    );
  }, [enabled, reload]);
  return { ...loaded, refresh: () => setReload((n) => n + 1) };
}

/** True when the user has a call that isn't cancelled (coming up or done). */
export const hasBookedCall = (calls: MyCall[]) => calls.some((c) => !isCancelled(c));

/** The calls the user can still book (not booked, or booked and cancelled). */
export function callsToBook(calls: MyCall[] | null): CallProduct[] {
  if (!calls) return [];
  const booked = new Set(calls.filter((c) => !isCancelled(c)).map((c) => c.productSlug));
  return (Object.keys(offers) as CallProduct[]).filter((p) => !booked.has(p));
}

/** Dashboard section: the calls the user can book. Hidden when both are booked. */
export function BookCalls({ state, sectionTitle }: { state: MyCallsState; sectionTitle: string }) {
  const toBook = callsToBook(state.calls);
  if (toBook.length === 0) return null;

  return (
    <section id="book-call" aria-labelledby="dash-book-call" className="flex scroll-mt-6 flex-col gap-4">
      <h2 id="dash-book-call" className={sectionTitle}>
        Book a call
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4">
        {toBook.map((p) => (
          <article key={p} className={`${card} flex flex-col gap-3.5`}>
            <div>
              <Eyebrow>{offers[p].eyebrow}</Eyebrow>
              <h3 className="m-0 mt-0.5 font-serif text-[30px] font-medium leading-[1.1]">{offers[p].title}</h3>
            </div>
            <p className="m-0 text-sm text-ink-soft">{offers[p].note}</p>
            <Link href={callPages[p]} className={buttonClass("dark", "mt-auto min-h-[50px] px-5")}>
              {offers[p].cta}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Dashboard section: the user's booked calls (with Meet links) and recently cancelled ones. */
export default function MyCalls({
  state,
  sectionTitle,
  email,
}: {
  state: MyCallsState;
  sectionTitle: string;
  /** The customer's email, quoted in the WhatsApp message for a change request. */
  email: string;
}) {
  const { calls, now } = state;
  const active = (calls ?? []).filter((c) => !isCancelled(c));
  // Cancelled calls stay visible for 30 days after their time, with the reason.
  const recentlyCancelled = (calls ?? []).filter(
    (c) => isCancelled(c) && new Date(c.startsAt).getTime() > now - 30 * 86_400_000,
  );
  const live = [...active, ...recentlyCancelled];

  return (
    <section id="calls" aria-labelledby="dash-calls" className="flex scroll-mt-6 flex-col gap-4">
      <h2 id="dash-calls" className={sectionTitle}>
        My calls
      </h2>
      {!calls ? (
        <p className="m-0 text-[15px] text-ink-soft">Loading…</p>
      ) : live.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-field bg-white px-6 py-8 text-center">
          <h3 className="m-0 font-serif text-[28px] font-medium leading-[1.15]">No calls yet</h3>
          <p className="m-0 max-w-[420px] text-[15px] text-ink-soft">Book a call and the time and Google Meet link appear here.</p>
          <a href="#book-call" className={buttonClass("dark", "min-h-[50px] px-5")}>
            Book a call
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4">
          {live.map((c) => {
            const past = new Date(c.endsAt).getTime() < now;
            const started = new Date(c.startsAt).getTime() <= now;
            const cancelled = isCancelled(c);
            return (
              <article key={c.id} className={`${card} flex flex-col gap-3.5`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Eyebrow>{c.productSlug === "team-call" ? "Discovery session" : "Private consultation"}</Eyebrow>
                    <h3 className="m-0 mt-0.5 font-serif text-[28px] font-medium leading-[1.15]">{callNames[c.productSlug]}</h3>
                  </div>
                  <span
                    className={`flex-none rounded-full px-3 py-1 text-xs font-semibold ${
                      cancelled ? "bg-sand" : c.status === "NEEDS_NEW_TIME" ? "bg-rust text-white" : past ? "bg-sand" : "bg-peach"
                    }`}
                  >
                    {cancelled ? "Cancelled" : c.status === "NEEDS_NEW_TIME" ? "Pick a new time" : past ? "Done" : "Booked"}
                  </span>
                </div>

                {cancelled ? (
                  <>
                    <p className="m-0 text-[15px] text-ink-soft">
                      <span className="line-through">{formatCallTime(c.startsAt)}</span> · cancelled
                    </p>
                    {c.cancelReason && <p className="m-0 text-[15px]">Reason: {c.cancelReason}</p>}
                    <p className="m-0 rounded-2xl bg-cream p-3.5 text-sm">
                      {c.refunded
                        ? "Your payment is refunded. It reaches your card, UPI or bank in 5–7 working days."
                        : "This call was not refunded."}
                    </p>
                  </>
                ) : c.status === "NEEDS_NEW_TIME" ? (
                  <>
                    <p className="m-0 text-[15px] text-ink-soft">
                      Your payment is received, but the time you picked was taken just before. Pick a new time; you
                      won&apos;t pay again.
                    </p>
                    <Link
                      href={`${callPages[c.productSlug]}?rebook=${encodeURIComponent(c.id)}`}
                      className={buttonClass("dark", "mt-auto min-h-[50px] px-5")}
                    >
                      Pick a new time
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="m-0 text-[15px]">
                      <strong>{formatCallTime(c.startsAt)}</strong>
                      <span className="text-ink-soft"> · 30 minutes on Google Meet</span>
                    </p>
                    {!past && c.changeRequestKind && (
                      <p className="m-0 rounded-2xl bg-cream p-3.5 text-sm">
                        {c.rescheduledAt
                          ? "Your call was moved to this new time. No further changes are possible for this booking."
                          : c.changeHandledAt
                            ? `Our team has handled your request to ${c.changeRequestKind === "CANCEL" ? "cancel" : "reschedule"}. No further changes are possible for this booking.`
                            : `You asked to ${c.changeRequestKind === "CANCEL" ? "cancel" : "reschedule"} this call${c.changeRequestedAt ? ` on ${formatDay(c.changeRequestedAt)}` : ""}. Our team will reply on WhatsApp. Only one request is allowed per booking.`}
                      </p>
                    )}
                    {!past && !c.changeRequestKind && c.rescheduledAt && (
                      <p className="m-0 rounded-2xl bg-cream p-3.5 text-sm">Our team moved your call to this new time.</p>
                    )}
                    {!past && c.meetingUrl && (
                      <a
                        href={c.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonClass("dark", "mt-auto min-h-[50px] px-5")}
                      >
                        Join on Google Meet
                      </a>
                    )}
                    {!started && !c.changeRequestKind && (
                      <CallChangeButton call={c} email={email} onSent={state.refresh} />
                    )}
                  </>
                )}

                {c.discountCode && !c.refunded && (
                  <div className="rounded-2xl bg-cream p-4 text-sm">
                    {c.discountCodeUsed ? (
                      <>Your {formatINR(prices.teamCall.amount)} credit was used for your coaching plan.</>
                    ) : c.discountCodeEndsAt && new Date(c.discountCodeEndsAt).getTime() <= now ? (
                      <>
                        Your {formatINR(prices.teamCall.amount)} coaching credit (code {c.discountCode}) expired on{" "}
                        {formatDate(c.discountCodeEndsAt)}.
                      </>
                    ) : (
                      <>
                        Your {formatINR(prices.teamCall.amount)} is adjusted if you join personal coaching. Use code{" "}
                        <strong className="font-mono text-[15px]">{c.discountCode}</strong> when buying a{" "}
                        <Link href={PT_PLANS_PATH} className="font-semibold text-ink underline underline-offset-4">
                          coaching plan
                        </Link>
                        {c.discountCodeEndsAt ? (
                          <>
                            {" "}
                            by <strong>{formatDate(c.discountCodeEndsAt)}</strong>
                          </>
                        ) : null}
                        .
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
