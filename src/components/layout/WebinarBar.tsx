"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import WebinarPrice from "@/components/webinar/WebinarPrice";
import { freeSeatEmail } from "@/lib/free-seat";
import { formatIST, type NextWebinar, paymentsApi } from "@/lib/payments";
import { useSession } from "@/lib/session";

const CLOSED_KEY = "acn_webinar_bar_closed";

function closedFor(id: string): boolean {
  try {
    return localStorage.getItem(CLOSED_KEY) === id;
  } catch {
    return false;
  }
}

/**
 * A slim bar above the header, only while a webinar is open for booking:
 * "Live webinar with Pragy · date · Book your seat". Hidden on the webinar page,
 * for people who already have a seat (a free one: booked in this browser), after the start, and once closed (✕,
 * remembered for that webinar).
 */
export default function WebinarBar() {
  const pathname = usePathname();
  const session = useSession();
  const [webinar, setWebinar] = useState<NextWebinar | null>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (session.status === "loading") return;
    let current = true;
    const signedIn = session.status === "signed-in";
    Promise.all([
      paymentsApi.nextWebinar(),
      signedIn ? paymentsApi.myWebinars(true).catch(() => ({ webinars: [] })) : Promise.resolve({ webinars: [] }),
    ]).then(
      ([next, mine]) => {
        if (!current) return;
        const w = next.webinar;
        const owned = Boolean(w && (mine.webinars.some((m) => m.id === w.id) || freeSeatEmail(w.id)));
        const started = Boolean(w && new Date(w.startsAt).getTime() <= Date.now());
        setWebinar(w);
        setHidden(!w || owned || started || closedFor(w.id));
      },
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, [session.status]);

  if (!webinar || hidden || pathname === "/webinar") return null;

  function close() {
    try {
      localStorage.setItem(CLOSED_KEY, webinar!.id);
    } catch {
      // Private browsing: hidden for this page only.
    }
    setHidden(true);
  }

  return (
    <div className="bg-ink px-4 text-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-center gap-3 py-2 text-center text-sm">
        <Link href="/webinar" className="min-w-0 rounded py-1 text-white no-underline hover:text-peach focus-visible:outline-2 focus-visible:outline-peach">
          <strong className="font-semibold">Live webinar with Pragy</strong>
          <span className="text-mist"> · {formatIST(webinar.startsAt)} · </span>
          {webinar.isFree && (
            <strong className="whitespace-nowrap font-semibold">
              <WebinarPrice webinar={webinar} crossedClass="font-normal text-mist" /> ·{" "}
            </strong>
          )}
          <span className="whitespace-nowrap font-semibold text-peach underline underline-offset-4">Book your seat →</span>
        </Link>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="flex-none cursor-pointer rounded-full border-0 bg-transparent px-2 py-1 font-sans text-base text-mist hover:text-white focus-visible:outline-2 focus-visible:outline-peach"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
