"use client";

import { useEffect, useRef, useState } from "react";
import { adminErrorMessage, adminUi } from "@/components/admin/AdminShell";
import { type AdminBooking, formatIstDateTime, manageApi } from "@/lib/admin";
import { callNames, callsApi, formatCallTime, formatDay, formatTime, istDayKey } from "@/lib/calls";

/**
 * Admin: move a call to a new free time (or give a time to a call that needs
 * one). Shows the customer's request next to the free times of that call's
 * calendar. Cal.com moves the booking and emails the customer.
 */
export default function RescheduleDialog({
  booking,
  onClose,
  onDone,
}: {
  booking: AdminBooking | null;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [slots, setSlots] = useState<{ id: string; list: string[] } | null>(null);
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (booking && !d.open) d.showModal();
    if (!booking && d.open) d.close();
  }, [booking]);

  // Free times of this call's calendar, loaded each time the window opens.
  useEffect(() => {
    if (!booking) return;
    let current = true;
    callsApi.slots(booking.productSlug).then(
      (r) => current && setSlots({ id: booking.id, list: r.slots }),
      (e) => {
        if (!current) return;
        setSlots({ id: booking.id, list: [] });
        setError(adminErrorMessage(e));
      },
    );
    return () => {
      current = false;
    };
  }, [booking]);

  if (!booking) return <dialog ref={ref} onClose={onClose} className="hidden" />;
  const b = booking;
  const free = slots?.id === b.id ? slots.list : null;
  const days = free ? [...new Set(free.map(istDayKey))] : [];
  const pickedDay = days.includes(day) ? day : (days[0] ?? "");
  const times = free ? free.filter((s) => istDayKey(s) === pickedDay) : [];
  const pickedTime = times.includes(time) ? time : "";
  const needsTime = b.status === "NEEDS_NEW_TIME";

  function reset() {
    setDay("");
    setTime("");
    setNote("");
    setError("");
    setSlots(null);
  }

  function close() {
    reset();
    onClose();
  }

  async function confirm() {
    if (!pickedTime) return;
    setBusy(true);
    setError("");
    try {
      await manageApi.rescheduleBooking(b.id, pickedTime, note.trim());
      reset();
      onDone(
        `${needsTime ? "Booked" : "Moved"} ${b.user.name ?? b.user.email}'s call to ${formatCallTime(pickedTime)}. Cal.com has emailed them the time and Meet link.`,
      );
    } catch (e) {
      setError(adminErrorMessage(e));
    }
    setBusy(false);
  }

  return (
    <dialog
      ref={ref}
      onClose={close}
      aria-labelledby="reschedule-title"
      className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] w-[min(560px,calc(100%-32px))] overflow-y-auto rounded-[28px] bg-white p-0 text-ink shadow-[0_24px_64px_rgba(0,0,0,0.35)] backdrop:bg-[rgba(42,36,32,0.8)]"
    >
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <h2 id="reschedule-title" className="m-0 font-serif text-[30px] font-medium leading-[1.1]">
          {needsTime ? "Give this call a time" : "Move this call"}
        </h2>
        <p className="m-0 text-[15px] text-ink-soft">
          <strong className="text-ink">{callNames[b.productSlug]}</strong>
          {needsTime ? "" : ` now on ${formatIstDateTime(b.startsAt)}`} for {b.user.name ?? b.user.email} (
          {b.user.email}).
        </p>

        {b.changeRequestKind && (
          <div className="rounded-2xl bg-cream p-3.5 text-sm">
            <span className="block font-semibold">
              Customer asked to {b.changeRequestKind === "CANCEL" ? "cancel" : "reschedule"}
            </span>
            {b.changeRequestReason && <span className="block">&ldquo;{b.changeRequestReason}&rdquo;</span>}
            {b.changeRequestFreeTimes && <span className="block">Free: {b.changeRequestFreeTimes}</span>}
          </div>
        )}

        {!free ? (
          <p className="m-0 text-sm text-ink-soft">Loading free times…</p>
        ) : free.length === 0 ? (
          <p className="m-0 text-sm text-ink-soft">
            No free times in the next 3 weeks. Free up time in the Google Calendar, then try again.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reschedule-day" className={adminUi.label}>
                Day
              </label>
              <select
                id="reschedule-day"
                value={pickedDay}
                onChange={(e) => {
                  setDay(e.target.value);
                  setTime("");
                }}
                className={adminUi.input}
              >
                {days.map((d) => (
                  <option key={d} value={d}>
                    {formatDay(free.find((s) => istDayKey(s) === d)!)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reschedule-time" className={adminUi.label}>
                Time (IST)
              </label>
              <select
                id="reschedule-time"
                value={pickedTime}
                onChange={(e) => setTime(e.target.value)}
                className={adminUi.input}
              >
                <option value="">Pick a time</option>
                {times.map((t) => (
                  <option key={t} value={t}>
                    {formatTime(t)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reschedule-note" className={adminUi.label}>
            Note <span className="font-normal text-ink-soft">(optional, the customer sees it in Cal.com&apos;s email)</span>
          </label>
          <input
            id="reschedule-note"
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Moved to the time you asked for"
            className={adminUi.input}
          />
        </div>

        {!needsTime && (
          <p className="m-0 text-sm text-ink-soft">
            Only one reschedule is allowed per booking. After this, the customer can&apos;t ask for another change.
          </p>
        )}

        {error && (
          <p role="alert" className="m-0 rounded-2xl bg-cream p-3.5 text-sm text-rust-dark">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={close} disabled={busy} className={`${adminUi.smallButton()} bg-white`}>
            Go back
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy || !pickedTime}
            className={adminUi.smallButton("dark")}
          >
            {busy ? "Working…" : pickedTime ? `Yes, move to ${formatCallTime(pickedTime)}` : "Pick a time"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
