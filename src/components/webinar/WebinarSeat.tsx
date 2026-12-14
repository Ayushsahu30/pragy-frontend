"use client";

import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui";
import { formatIST, type MyWebinar } from "@/lib/payments";

/** The "Join" button appears this long before the start. */
export const JOIN_EARLY_MINUTES = 15;

/** The current time, refreshed every minute, so the Join button appears on time. */
export function useNow(): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);
  return now;
}

/**
 * A webinar seat someone bought: date, time and the Google Meet link, with a
 * Join button from 15 minutes before the start. Shown on the webinar page and
 * in My account.
 */
export default function WebinarSeat({ webinar, className = "" }: { webinar: MyWebinar; className?: string }) {
  const now = useNow();
  const start = new Date(webinar.startsAt).getTime();
  const end = start + webinar.durationMinutes * 60_000;
  const cancelled = webinar.status === "CANCELLED";
  const over = webinar.status === "FINISHED" || (now > 0 && now > end);
  const joinable = !cancelled && !over && now > 0 && now >= start - JOIN_EARLY_MINUTES * 60_000;
  const badge = cancelled ? "Cancelled" : over ? "Finished" : joinable ? "Starting now" : "You're booked";

  return (
    <article className={`flex flex-col gap-3.5 rounded-3xl border border-line bg-white p-6 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-rust">Your live webinar</p>
          <h3 className="m-0 mt-0.5 font-serif text-[28px] font-medium leading-[1.15]">{webinar.title}</h3>
        </div>
        <span className="flex-none rounded-full bg-peach px-3 py-1 text-xs font-semibold">{badge}</span>
      </div>
      <p className="m-0 text-[15px] text-ink-soft">
        {formatIST(webinar.startsAt)} · {webinar.durationMinutes} minutes
      </p>

      {cancelled ? (
        <p className="m-0 text-sm text-ink-soft">This webinar was cancelled. Our team will refund your payment; we&apos;ve emailed you about it.</p>
      ) : over ? null : webinar.meetingUrl ? (
        joinable ? (
          <a
            href={webinar.meetingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("dark", "mt-auto min-h-[50px] self-start px-5")}
          >
            Join the webinar
          </a>
        ) : (
          <p className="m-0 text-sm text-ink-soft">
            The <strong className="text-ink">Join</strong> button appears here {JOIN_EARLY_MINUTES} minutes before the start.
            Joining link:{" "}
            <a
              href={webinar.meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all font-semibold text-ink underline underline-offset-4"
            >
              {webinar.meetingUrl}
            </a>
          </p>
        )
      ) : (
        <p className="m-0 text-sm text-ink-soft">
          The joining link appears here, and in your reminder emails, before the webinar starts.
        </p>
      )}
    </article>
  );
}
