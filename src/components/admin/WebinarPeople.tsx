"use client";

import { useEffect, useRef, useState } from "react";
import { adminErrorMessage, adminUi } from "@/components/admin/AdminShell";
import {
  type AdminWebinar,
  downloadCsv,
  formatIstDateTime,
  isoToIstInput,
  manageApi,
  type WebinarBuyer,
  type WebinarSignup,
} from "@/lib/admin";
import { formatPaise } from "@/lib/payments";

/** People shown at first, and added by each "Show more". */
const STEP = 50;

type Person = {
  key: string;
  name: string | null;
  email: string;
  phone: string | null;
  bookedAt: string;
  source: string | null;
  campaign: string | null;
  /** "Free", "₹500" or "Given by the team". */
  paid: string;
  /** Free seats only: whether the booking email went out. */
  emailSent?: boolean;
};

const plural = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/** Everyone with a seat, newest first. */
function toPeople(buyers: WebinarBuyer[], signups: WebinarSignup[]): Person[] {
  return [
    ...buyers.map((b) => ({
      ...b,
      key: b.orderId,
      bookedAt: b.boughtAt,
      paid: b.manual ? "Given by the team" : formatPaise(b.amountPaise),
    })),
    ...signups.map((s) => ({
      ...s,
      key: s.email,
      bookedAt: s.createdAt,
      paid: "Free",
      emailSent: s.confirmationSentAt !== null,
    })),
  ].sort((a, b) => b.bookedAt.localeCompare(a.bookedAt));
}

/** Admin → Webinars → "See people": who has a seat in one webinar, with a CSV download. */
export default function WebinarPeople({ webinar, onClose }: { webinar: AdminWebinar; onClose: () => void }) {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(STEP);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
    let current = true;
    manageApi.webinarBuyers(webinar.id).then(
      (r) => current && setPeople(toPeople(r.buyers, r.signups)),
      (e: unknown) => current && setError(adminErrorMessage(e)),
    );
    return () => {
      current = false;
    };
  }, [webinar.id]);

  const words = search.trim().toLowerCase();
  const digits = words.replace(/\D/g, "");
  const found = (people ?? []).filter(
    (p) =>
      !words ||
      p.email.includes(words) ||
      p.name?.toLowerCase().includes(words) ||
      (digits.length > 3 && p.phone?.includes(digits)),
  );

  function download() {
    downloadCsv(`webinar-people-${isoToIstInput(webinar.startsAt).slice(0, 10)}.csv`, [
      ["Name", "Email", "Phone", "Booked at (IST)", "Paid", "Came from", "Campaign"],
      ...(people ?? []).map((p) => [p.name, p.email, p.phone, formatIstDateTime(p.bookedAt), p.paid, p.source, p.campaign]),
    ]);
  }

  return (
    <section aria-labelledby="webinar-people" className={`${adminUi.card} flex flex-col gap-4 max-sm:p-4`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            ref={heading}
            id="webinar-people"
            tabIndex={-1}
            className="m-0 scroll-mt-6 font-serif text-[28px] font-medium leading-[1.15] outline-none"
          >
            {people ? plural(people.length) : "People"}
          </h2>
          <p className="m-0 mt-1 text-sm text-ink-soft">
            {webinar.title} · {formatIstDateTime(webinar.startsAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={download} disabled={!people?.length} className={`${adminUi.smallButton()} bg-white`}>
            Download CSV
          </button>
          <button type="button" onClick={onClose} className={`${adminUi.smallButton()} bg-white`}>
            Close
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="m-0 rounded-2xl bg-cream p-3.5 text-sm text-rust-dark">
          {error}
        </p>
      )}
      {!people && !error && <p className="m-0 text-sm text-ink-soft">Loading people…</p>}
      {people && people.length === 0 && <p className="m-0 text-sm text-ink-soft">Nobody has booked a seat yet.</p>}

      {people && people.length > 0 && (
        <>
          <input
            type="search"
            aria-label="Search by name, email or phone"
            placeholder="Search by name, email or phone"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShown(STEP);
            }}
            className={`${adminUi.input} max-w-[420px]`}
          />
          <ul className="m-0 flex list-none flex-col border-b border-line p-0 text-sm">
            {found.slice(0, shown).map((p) => (
              <li key={p.key} className="grid gap-x-5 gap-y-1 border-t border-line py-3.5 md:grid-cols-[1fr_1.5fr_1fr_1fr]">
                <span className="font-semibold">{p.name || <span className="font-normal text-ink-soft">No name</span>}</span>
                <span className="min-w-0">
                  <a href={`mailto:${p.email}`} className="block text-ink underline underline-offset-4 [overflow-wrap:anywhere]">
                    {p.email}
                  </a>
                  {p.phone && (
                    <a
                      href={`https://wa.me/${p.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex min-h-11 items-center gap-1 font-semibold text-ink underline underline-offset-4 md:min-h-0"
                    >
                      WhatsApp {p.phone}
                    </a>
                  )}
                </span>
                <span>
                  {formatIstDateTime(p.bookedAt)}
                  {p.source && (
                    <span className="block text-ink-soft">
                      From {p.source}
                      {p.campaign && ` (${p.campaign})`}
                    </span>
                  )}
                </span>
                <span>
                  {p.paid}
                  {p.emailSent !== undefined && (
                    <span className={`block ${p.emailSent ? "text-ink-soft" : "font-semibold text-rust-dark"}`}>
                      {p.emailSent ? "Booking email sent" : "Booking email not sent"}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {found.length === 0 && <p className="m-0 text-sm text-ink-soft">Nobody matches “{search.trim()}”.</p>}
          {found.length > shown && (
            <button type="button" onClick={() => setShown((n) => n + STEP)} className={`${adminUi.smallButton()} self-start bg-white`}>
              Show more ({found.length - shown} left)
            </button>
          )}
        </>
      )}
    </section>
  );
}
