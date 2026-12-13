"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import WebinarSeat from "@/components/webinar/WebinarSeat";
import { formatIST, type MyWebinar, type NextWebinar, paymentsApi } from "@/lib/payments";

type Spot = { seats: MyWebinar[]; next: NextWebinar | null };

/**
 * My account, only when it applies: the person's upcoming webinar seat(s), or
 * a small "book your seat" banner when a webinar is scheduled that they don't
 * have. Shows nothing when no webinar is scheduled.
 */
export default function WebinarSpot() {
  const [spot, setSpot] = useState<Spot | null>(null);

  useEffect(() => {
    let current = true;
    Promise.all([
      paymentsApi.myWebinars(true).catch(() => ({ webinars: [] as MyWebinar[] })),
      paymentsApi.nextWebinar().catch(() => ({ webinar: null })),
    ]).then(([mine, next]) => current && setSpot({ seats: mine.webinars, next: next.webinar }));
    return () => {
      current = false;
    };
  }, []);

  if (!spot) return null;
  if (spot.seats.length > 0) {
    return (
      <section id="webinars" aria-label="Your webinar" className="grid scroll-mt-6 gap-4 md:grid-cols-2">
        {spot.seats.map((w) => (
          <WebinarSeat key={w.id} webinar={w} />
        ))}
      </section>
    );
  }
  if (!spot.next) return null;
  return (
    <Link
      href="/webinar"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-3xl border border-line bg-peach px-6 py-4 text-ink no-underline hover:bg-[#ffd9ae] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
    >
      <span className="text-[15px]">
        <strong className="font-semibold">Live webinar with Pragy</strong> · {formatIST(spot.next.startsAt)}
      </span>
      <span className="text-[15px] font-semibold">Book your seat →</span>
    </Link>
  );
}
