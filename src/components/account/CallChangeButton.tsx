"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { CloseIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/auth";
import { type CallProduct, type ChangeKind, callNames, callsApi, formatCallTime, type MyCall } from "@/lib/calls";

const fieldClass =
  "w-full rounded-[14px] border border-field bg-white px-4 py-3 font-sans text-[15px] text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rust";

/** A short reference the team can match with the booking. */
const bookingRef = (id: string) => id.slice(-8).toUpperCase();

/** The calls as the customer names them in their own WhatsApp message. */
const callNamesForCustomer: Record<CallProduct, string> = {
  "team-call": "discovery call with your team",
  consultation: "private consultation with Pragy",
};

/** The message WhatsApp opens with (written by the customer, to us). */
function buildMessage(call: MyCall, kind: ChangeKind, reason: string, freeTimes: string, email: string): string {
  const what = kind === "CANCEL" ? "cancel" : "reschedule";
  return (
    `Hi, I want to ${what} my ${callNamesForCustomer[call.productSlug]} on ${formatCallTime(call.startsAt)} ` +
    `(booking ref ${bookingRef(call.id)}, ${email}). Reason: ${reason}.` +
    (kind === "RESCHEDULE" ? ` I am free: ${freeTimes}.` : "")
  );
}

/**
 * "Cancel or reschedule" on an upcoming call in My calls. Customers can't cancel
 * or pick a new time themselves: the request is saved for the team (Admin →
 * Bookings), then WhatsApp opens with the message written. The team reviews
 * the reason and refunds, gives a new time of their choosing, or declines.
 */
export default function CallChangeButton({
  call,
  email,
  onSent,
}: {
  call: MyCall;
  email: string;
  onSent: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState<ChangeKind>("CANCEL");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const id = useId();
  const consultation = call.productSlug === "consultation";

  function open() {
    setError("");
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const reason = String(data.get("reason") ?? "").trim();
    const freeTimes = String(data.get("freeTimes") ?? "").trim();
    if (reason.length < 3) {
      setError("Please tell us the reason.");
      return;
    }
    if (kind === "RESCHEDULE" && freeTimes.length < 3) {
      setError("Please tell us which dates and times you are free.");
      return;
    }

    // Open the WhatsApp tab now, while the click still counts: browsers block
    // tabs opened later, after waiting for the server.
    const tab = site.whatsappNumber ? window.open("", "_blank") : null;
    if (tab) tab.opener = null;
    setError("");
    setBusy(true);
    try {
      await callsApi.requestChange(call.id, kind === "RESCHEDULE" ? { kind, reason, freeTimes } : { kind, reason });
    } catch (e) {
      // Wrong details or a call that can't be changed: show why. Anything else
      // (server down): still continue to WhatsApp, the team gets the message there.
      if (e instanceof ApiError && (e.status === 400 || e.status === 404 || e.status === 409)) {
        tab?.close();
        setError(e.message);
        setBusy(false);
        // Already sent from another tab, or the call changed: show the latest state.
        if (e.status === 409) onSent();
        return;
      }
    }
    setBusy(false);

    if (site.whatsappNumber) {
      const url = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(
        buildMessage(call, kind, reason, freeTimes, email),
      )}`;
      track("whatsapp_click", { context: kind === "CANCEL" ? "call_cancel" : "call_reschedule" });
      if (tab) tab.location.href = url;
      else window.location.href = url;
    }
    form.reset();
    setKind("CANCEL");
    close();
    onSent();
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={buttonClass("outline", "min-h-[46px] cursor-pointer bg-white px-5 font-sans")}
      >
        Cancel or reschedule
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] w-[min(520px,calc(100%-32px))] overflow-y-auto rounded-[28px] bg-white p-0 text-ink shadow-[0_24px_64px_rgba(0,0,0,0.35)] backdrop:bg-[rgba(42,36,32,0.8)]"
      >
        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
                {callNames[call.productSlug]}
              </span>
              <h3 id={`${id}-title`} className="m-0 font-serif text-[34px] font-medium leading-[1.1]">
                Cancel or reschedule
              </h3>
              <p className="m-0 text-[15px] text-ink-soft">{formatCallTime(call.startsAt)}</p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
            >
              <CloseIcon />
            </button>
          </div>

          <ul className="m-0 flex list-disc flex-col gap-1.5 rounded-2xl bg-cream py-4 pl-8 pr-4 text-sm leading-[1.5]">
            <li>
              <strong>You can send only one request for this booking.</strong> After that, no more changes can be made
              on the website.
            </li>
            <li>
              Only one reschedule is allowed. Tell us when you are free and our team picks the new time. If you
              can&apos;t join the new time, it counts as a no-show: no refund and no new time.
            </li>
            <li>Our team reviews your reason and replies on WhatsApp. Refunds and new times are decided by the team.</li>
            {consultation ? (
              <li>This consultation is non-refundable.</li>
            ) : (
              <li>A refund is possible only if you ask within 15 days of booking.</li>
            )}
          </ul>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-1.5 p-0 text-sm font-semibold">What do you want?</legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["CANCEL", "Cancel"],
                    ["RESCHEDULE", "Reschedule"],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    key={value}
                    className="flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-[14px] border border-field bg-white px-3.5 text-[15px] has-[:checked]:border-ink has-[:checked]:bg-peach has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-rust"
                  >
                    <input
                      type="radio"
                      name="kind"
                      value={value}
                      checked={kind === value}
                      onChange={() => setKind(value)}
                      className="h-4.5 w-4.5 flex-none accent-ink"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-reason`} className="text-sm font-semibold">
                Reason
              </label>
              <textarea
                id={`${id}-reason`}
                name="reason"
                required
                minLength={3}
                maxLength={500}
                rows={3}
                className={fieldClass}
              />
            </div>

            {kind === "RESCHEDULE" && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-free`} className="text-sm font-semibold">
                  When are you free? <span className="font-normal text-ink-soft">(dates and times)</span>
                </label>
                <textarea
                  id={`${id}-free`}
                  name="freeTimes"
                  required
                  minLength={3}
                  maxLength={300}
                  rows={2}
                  placeholder="e.g. 4 or 5 Dec, after 6 pm"
                  className={fieldClass}
                />
              </div>
            )}

            {error && (
              <p role="alert" className="m-0 rounded-2xl bg-cream p-3.5 text-sm text-rust-dark">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className={buttonClass("dark", "mt-1 cursor-pointer border-0 font-sans disabled:opacity-60")}
            >
              {busy ? "Sending…" : "Send on WhatsApp"}
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
