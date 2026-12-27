"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import WebinarPrice from "@/components/webinar/WebinarPrice";
import { freeSeatEmail, onFreeSeatBooked } from "@/lib/free-seat";
import { formatDayIST, formatIST, type NextWebinar, paymentsApi } from "@/lib/payments";
import { useSession } from "@/lib/session";

const CLOSED_KEY = "acn_webinar_bar_closed";

/** Pages without the bar: booking itself, the admin area, and reading a bought course or file. */
const HIDDEN_ON = ["/webinar", "/admin", "/courses/", "/vault/"];
const hiddenOn = (path: string) => HIDDEN_ON.some((p) => (p.endsWith("/") ? path.startsWith(p) : path === p || path.startsWith(`${p}/`)));

function closedFor(id: string): boolean {
  try {
    return sessionStorage.getItem(CLOSED_KEY) === id;
  } catch {
    return false;
  }
}

/**
 * A slim bar at the very top of (almost) every page, only while a webinar is
 * open for booking. It stays there while scrolling; its height goes into the
 * CSS variable --bar-h, so sticky headers sit right under it (globals.css).
 * Hidden for people who already have a seat (a free one: booked in this
 * browser), after the start, and once closed (✕, until their next visit).
 */
export default function WebinarBar() {
  const pathname = usePathname();
  const session = useSession();
  const bar = useRef<HTMLDivElement>(null);
  const [webinar, setWebinar] = useState<NextWebinar | null>(null);
  const [hidden, setHidden] = useState(true);
  const visible = webinar !== null && !hidden && !hiddenOn(pathname);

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

  useEffect(() => onFreeSeatBooked(() => setHidden(true)), []);

  useEffect(() => {
    if (!visible || !bar.current) return;
    const root = document.documentElement;
    const element = bar.current;
    const observer = new ResizeObserver(() => root.style.setProperty("--bar-h", `${element.offsetHeight}px`));
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--bar-h");
    };
  }, [visible]);

  if (!visible) return null;

  function close() {
    try {
      sessionStorage.setItem(CLOSED_KEY, webinar!.id);
    } catch {
      // Private browsing: hidden for this page only.
    }
    setHidden(true);
  }

  return (
    <div ref={bar} role="region" aria-label="Live webinar" className="sticky top-0 z-[45] bg-ink pl-4 pr-2 text-white print:hidden sm:px-4">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 py-1.5 text-sm sm:justify-center sm:gap-3">
        <Link
          href="/webinar"
          className="group flex min-w-0 flex-1 items-center justify-between gap-3 rounded text-white no-underline focus-visible:outline-2 focus-visible:outline-peach sm:flex-none"
        >
          <span className="min-w-0 leading-tight">
            <strong className="font-semibold">
              Live webinar<span className="max-sm:hidden"> with Pragy</span>
            </strong>
            {/* Phones: the date goes on a second line, without the weekday and year. */}
            <span className="text-mist max-sm:hidden"> · {formatIST(webinar.startsAt)}</span>
            {(webinar.isFree || webinar.normalPricePaise) && (
              <span className="whitespace-nowrap font-semibold">
                {" "}
                · <WebinarPrice webinar={webinar} crossedClass="font-normal text-mist" />
              </span>
            )}
            <span className="block text-[13px] text-mist sm:hidden">{formatDayIST(webinar.startsAt)}</span>
          </span>
          <span className="flex min-h-9 flex-none items-center rounded-full bg-peach px-4 font-semibold text-ink group-hover:bg-white">
            Book a seat
          </span>
        </Link>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="flex h-9 w-9 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-transparent font-sans text-base text-mist hover:text-white focus-visible:outline-2 focus-visible:outline-peach"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
