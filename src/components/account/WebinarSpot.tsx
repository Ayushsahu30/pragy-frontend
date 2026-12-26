"use client";

import { useEffect, useState } from "react";
import WebinarSeat from "@/components/webinar/WebinarSeat";
import { type MyWebinar, paymentsApi } from "@/lib/payments";

/**
 * My account: the person's upcoming webinar seat(s), if any. People without a
 * seat see the bar at the top of the page instead (WebinarBar).
 */
export default function WebinarSpot() {
  const [seats, setSeats] = useState<MyWebinar[]>([]);

  useEffect(() => {
    let current = true;
    paymentsApi.myWebinars(true).then(
      (mine) => current && setSeats(mine.webinars),
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, []);

  if (seats.length === 0) return null;
  return (
    <section id="webinars" aria-label="Your webinar" className="grid scroll-mt-6 gap-4 md:grid-cols-2">
      {seats.map((w) => (
        <WebinarSeat key={w.id} webinar={w} />
      ))}
    </section>
  );
}
