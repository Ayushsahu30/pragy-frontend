"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import AdminShell, { adminErrorMessage, adminUi } from "@/components/admin/AdminShell";
import RescheduleDialog from "@/components/admin/RescheduleDialog";
import { type AdminBooking, type BookingsTab, downloadCsv, formatIstDateTime, manageApi } from "@/lib/admin";
import { callNames } from "@/lib/calls";
import { formatPaise } from "@/lib/payments";

const tabs: { id: BookingsTab; label: string }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "decide", label: "Cancelled – decide refund" },
  { id: "attention", label: "Needs a new time" },
  { id: "past", label: "Past & cancelled" },
];

/** Ready-made reasons; the chosen one is sent to the customer in Cal.com's email. */
const reasons = [
  "Customer asked to cancel",
  "Customer didn't join (no-show)",
  "Pragy or the team can't make it",
];

const cancelledByLabel: Record<string, string> = {
  ADMIN: "Cancelled by admin",
  HOST: "Cancelled in Cal.com by Pragy or the team",
  CUSTOMER: "Cancelled by the customer",
};

type Dialog =
  | { kind: "cancel"; booking: AdminBooking }
  | { kind: "refund"; booking: AdminBooking }
  | { kind: "no-refund"; booking: AdminBooking }
  | null;

/** Admin: paid calls booked through Cal.com, with cancel and refund. */
const requestLabel: Record<"CANCEL" | "RESCHEDULE", string> = {
  CANCEL: "Asked to cancel",
  RESCHEDULE: "Asked to reschedule",
};

export default function AdminBookings() {
  return (
    <AdminShell
      title="Bookings"
      intro="Paid discovery calls (₹999, team calendar) and consultations (₹4,499, Pragy's calendar). Cancel here with or without a refund; Cal.com emails the customer with your reason. Nothing is ever refunded automatically."
    >
      <BookingsContent />
    </AdminShell>
  );
}

function BookingsContent() {
  const [when, setWhen] = useState<BookingsTab>("upcoming");
  const [product, setProduct] = useState<"" | "team-call" | "consultation">("");
  const [reload, setReload] = useState(0);
  const [loaded, setLoaded] = useState<{
    key: string;
    at: number;
    attention: number;
    decide: number;
    requests: number;
    bookings: AdminBooking[];
  } | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [handling, setHandling] = useState("");
  const [moving, setMoving] = useState<AdminBooking | null>(null);
  const handleError = useCallback((e: unknown) => setError(adminErrorMessage(e)), []);
  const key = `${when}|${product}|${reload}`;
  const result = loaded?.key === key ? loaded : null;

  useEffect(() => {
    let current = true;
    const k = `${when}|${product}|${reload}`;
    manageApi
      .bookings(when, product)
      .then((r) => current && setLoaded({ ...r, key: k, at: Date.now() }), handleError);
    return () => {
      current = false;
    };
  }, [when, product, reload, handleError]);

  function done(message: string) {
    setDialog(null);
    setMoving(null);
    setError("");
    setNotice(message);
    setReload((r) => r + 1);
  }

  /** The team dealt with a cancel/reschedule request without cancelling or moving the call. */
  async function markHandled(b: AdminBooking) {
    setHandling(b.id);
    setNotice("");
    try {
      await manageApi.changeHandled(b.id);
      done(`Request from ${b.user.name ?? b.user.email} marked as handled.`);
    } catch (e) {
      handleError(e);
    } finally {
      setHandling("");
    }
  }

  function download() {
    if (!result) return;
    downloadCsv(`bookings-${when}-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["When (IST)", "Call", "Name", "Email", "Phone", "Status", "Paid (₹)", "Cancelled by", "Reason", "Customer request", "Request reason", "Free times", "Request handled (IST)", "Moved by admin (IST)", "Meet link"],
      ...result.bookings.map((b) => [
        formatIstDateTime(b.startsAt),
        callNames[b.productSlug],
        b.user.name,
        b.user.email,
        b.user.phone,
        b.order.status === "REFUNDED" ? "Refunded" : b.status,
        b.order.amountPaise / 100,
        b.cancelledBy ? cancelledByLabel[b.cancelledBy] : "",
        b.cancelReason,
        b.changeRequestKind ? requestLabel[b.changeRequestKind] : "",
        b.changeRequestReason,
        b.changeRequestFreeTimes,
        b.changeHandledAt ? formatIstDateTime(b.changeHandledAt) : "",
        b.rescheduledAt ? formatIstDateTime(b.rescheduledAt) : "",
        b.meetingUrl,
      ]),
    ]);
  }

  const count = (id: BookingsTab) =>
    (id === "attention" ? loaded?.attention : id === "decide" ? loaded?.decide : id === "upcoming" ? loaded?.requests : 0) ?? 0;

  return (
    <section aria-label="Bookings" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Which bookings">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={when === t.id}
              onClick={() => {
                setWhen(t.id);
                setNotice("");
              }}
              className={`min-h-11 cursor-pointer rounded-full border px-4 font-sans text-sm font-semibold ${
                when === t.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink"
              }`}
            >
              {t.label}
              {count(t.id) > 0 && <span className="ml-2 rounded-full bg-rust px-2 py-0.5 text-xs text-white">{count(t.id)}</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-call" className={adminUi.label}>
              Call
            </label>
            <select
              id="booking-call"
              value={product}
              onChange={(e) => setProduct(e.target.value as typeof product)}
              className={`${adminUi.input} w-[260px]`}
            >
              <option value="">All calls</option>
              <option value="team-call">Discovery call (₹999)</option>
              <option value="consultation">Consultation (₹4,499)</option>
            </select>
          </div>
          <button
            type="button"
            onClick={download}
            disabled={!result || result.bookings.length === 0}
            className={`${adminUi.smallButton()} bg-white`}
          >
            Download (CSV)
          </button>
        </div>
      </div>

      {when === "upcoming" && (loaded?.requests ?? 0) > 0 && (
        <p className="m-0 text-sm text-ink-soft">
          Calls marked &ldquo;Asked to cancel&rdquo; or &ldquo;Asked to reschedule&rdquo; have a request from the
          customer (also sent on WhatsApp). Review the reason, then cancel with or without a refund, use
          &ldquo;Reschedule…&rdquo; to move the call to a time that suits you, or choose &ldquo;Mark handled&rdquo;.
          Each booking allows only one request and one reschedule.
        </p>
      )}
      {when === "decide" && (
        <p className="m-0 text-sm text-ink-soft">
          These calls were cancelled in Cal.com (by Pragy, the team or the customer) and the payment is still kept.
          Nothing is refunded until you choose. Refund, or choose &ldquo;No refund&rdquo; to close it.
        </p>
      )}
      {when === "attention" && (
        <p className="m-0 text-sm text-ink-soft">
          These people paid, but their time was taken before the booking. They see &ldquo;Pick a new time&rdquo; in My
          account. You can also cancel with or without a refund.
        </p>
      )}

      {error && (
        <p role="alert" className={adminUi.error}>
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className={adminUi.success}>
          {notice}
        </p>
      )}

      <div className="relative overflow-x-auto rounded-3xl border border-line bg-white">
        <table className={`${adminUi.table} min-w-[1040px]`}>
          <thead>
            <tr className="border-b border-line text-[13px] text-ink-soft">
              <th scope="col" className={adminUi.th}>When (IST)</th>
              <th scope="col" className={adminUi.th}>Call</th>
              <th scope="col" className={adminUi.th}>Customer</th>
              <th scope="col" className={`${adminUi.th} text-right`}>Paid</th>
              <th scope="col" className={adminUi.th}>Status</th>
              <th scope="col" className={adminUi.th}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {result?.bookings.map((b) => {
              const refunded = b.order.status === "REFUNDED";
              const past = new Date(b.endsAt).getTime() < result.at;
              // A call that already happened can't be cancelled (refund it from Orders if ever needed).
              const canCancel = (b.status === "BOOKED" && !past) || b.status === "NEEDS_NEW_TIME";
              const needsDecision = b.status === "CANCELLED" && !refunded && !b.refundDecidedAt;
              return (
                <tr key={b.id} className="border-b border-line align-top last:border-0">
                  <td className={`${adminUi.td} whitespace-nowrap font-semibold`}>
                    {formatIstDateTime(b.startsAt)}
                    {b.meetingUrl && b.status === "BOOKED" && !past && (
                      <a
                        href={b.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block font-normal text-ink underline underline-offset-4"
                      >
                        Open Meet
                      </a>
                    )}
                  </td>
                  <td className={adminUi.td}>{callNames[b.productSlug]}</td>
                  <td className={`${adminUi.td} min-w-[220px]`}>
                    <Link
                      href="/admin/access"
                      onClick={() => {
                        try {
                          sessionStorage.setItem("admin-access-email", b.user.email);
                        } catch {
                          // sessionStorage unavailable; the page just won't pre-fill.
                        }
                      }}
                      className="block font-semibold text-ink underline decoration-line underline-offset-4"
                    >
                      {b.user.name ?? b.user.email}
                    </Link>
                    <span className="block break-all text-ink-soft">{b.user.email}</span>
                    {b.user.phone && <span className="block text-ink-soft">{b.user.phone}</span>}
                  </td>
                  <td className={`${adminUi.td} whitespace-nowrap text-right tabular-nums`}>
                    {formatPaise(b.order.amountPaise)}
                  </td>
                  <td className={`${adminUi.td} min-w-[220px]`}>
                    <span
                      className={`${adminUi.badge} ${
                        refunded
                          ? "bg-sand"
                          : b.status === "NEEDS_NEW_TIME" || needsDecision
                            ? "bg-rust text-white"
                            : b.status === "CANCELLED"
                              ? "bg-sand"
                              : "bg-peach"
                      }`}
                    >
                      {refunded
                        ? "Cancelled · refunded"
                        : needsDecision
                          ? "Cancelled · decide refund"
                          : b.status === "CANCELLED"
                            ? "Cancelled · no refund"
                            : b.status === "NEEDS_NEW_TIME"
                              ? "Needs a new time"
                              : past
                                ? "Done"
                                : "Booked"}
                    </span>
                    {b.cancelledBy && <span className="mt-1 block text-ink-soft">{cancelledByLabel[b.cancelledBy]}</span>}
                    {b.cancelReason && <span className="block text-ink">&ldquo;{b.cancelReason}&rdquo;</span>}
                    {b.rescheduledAt && (
                      <span className="mt-1 block text-ink-soft">Moved by admin on {formatIstDateTime(b.rescheduledAt)}</span>
                    )}
                    {b.changeRequestKind && (
                      <span className={`mt-2 block rounded-2xl p-3 ${b.changeHandledAt ? "border border-line" : "bg-cream"}`}>
                        <span className={`${adminUi.badge} ${b.changeHandledAt ? "bg-sand" : "bg-rust text-white"}`}>
                          {requestLabel[b.changeRequestKind]}
                          {b.changeHandledAt ? " · handled" : ""}
                        </span>
                        {b.changeRequestedAt && (
                          <span className="mt-1 block text-ink-soft">on {formatIstDateTime(b.changeRequestedAt)}</span>
                        )}
                        {b.changeRequestReason && (
                          <span className="block text-ink">&ldquo;{b.changeRequestReason}&rdquo;</span>
                        )}
                        {b.changeRequestFreeTimes && (
                          <span className="block text-ink">Free: {b.changeRequestFreeTimes}</span>
                        )}
                        {b.changeHandledAt && (
                          <span className="block text-ink-soft">Handled on {formatIstDateTime(b.changeHandledAt)}</span>
                        )}
                      </span>
                    )}
                  </td>
                  <td className={`${adminUi.td} text-right`}>
                    <div className="flex flex-wrap justify-end gap-2">
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotice("");
                            setMoving(b);
                          }}
                          className={`${adminUi.smallButton()} bg-white`}
                        >
                          {b.status === "NEEDS_NEW_TIME" ? "Give a time…" : "Reschedule…"}
                        </button>
                      )}
                      {b.changeRequestKind && !b.changeHandledAt && (
                        <button
                          type="button"
                          onClick={() => markHandled(b)}
                          disabled={handling === b.id}
                          className={`${adminUi.smallButton()} bg-white`}
                        >
                          {handling === b.id ? "Saving…" : "Mark handled"}
                        </button>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotice("");
                            setDialog({ kind: "cancel", booking: b });
                          }}
                          className={`${adminUi.smallButton()} bg-white`}
                        >
                          Cancel…
                        </button>
                      )}
                      {needsDecision && (
                        <>
                          <button
                            type="button"
                            onClick={() => setDialog({ kind: "refund", booking: b })}
                            className={adminUi.smallButton("dark")}
                          >
                            Refund
                          </button>
                          <button
                            type="button"
                            onClick={() => setDialog({ kind: "no-refund", booking: b })}
                            className={`${adminUi.smallButton()} bg-white`}
                          >
                            No refund
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {result && result.bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-soft">
                  {when === "decide" || when === "attention" ? "Nothing needs attention." : "No bookings here yet."}
                </td>
              </tr>
            )}
            {!result && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-soft">
                  Loading bookings…
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <BookingDialog dialog={dialog} onClose={() => setDialog(null)} onDone={done} />
      <RescheduleDialog booking={moving} onClose={() => setMoving(null)} onDone={done} />
    </section>
  );
}

/** "Are you sure?" for cancel (with or without refund), refund, or no refund. */
function BookingDialog({
  dialog,
  onClose,
  onDone,
}: {
  dialog: Dialog;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [refund, setRefund] = useState(false);
  const [preset, setPreset] = useState(reasons[0]);
  const [other, setOther] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (dialog && !d.open) d.showModal();
    if (!dialog && d.open) d.close();
  }, [dialog]);

  if (!dialog) return <dialog ref={ref} onClose={onClose} className="hidden" />;
  const b = dialog.booking;
  const amount = formatPaise(b.order.amountPaise);
  const consultation = b.productSlug === "consultation";
  const reason = preset === "Other" ? other.trim() : preset;

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      if (dialog!.kind === "cancel") {
        await manageApi.cancelBooking(b.id, refund, reason);
        const emailed = b.status === "BOOKED" ? " Cal.com has emailed them." : "";
        onDone(
          refund
            ? `Cancelled and ${amount} refunded to ${b.user.email}.${emailed}`
            : `Cancelled without a refund for ${b.user.email}.${emailed}`,
        );
      } else if (dialog!.kind === "refund") {
        await manageApi.refundBooking(b.id);
        onDone(`${amount} refunded to ${b.user.email} (5–7 working days).`);
      } else {
        await manageApi.noRefundBooking(b.id);
        onDone(`Closed without a refund for ${b.user.email}.`);
      }
      setRefund(false);
      setPreset(reasons[0]);
      setOther("");
    } catch (e) {
      setError(adminErrorMessage(e));
    }
    setBusy(false);
  }

  const title =
    dialog.kind === "cancel"
      ? `Cancel this ${consultation ? "consultation" : "discovery call"}?`
      : dialog.kind === "refund"
        ? `Refund ${amount}?`
        : "Close without a refund?";
  const willRefund = dialog.kind === "refund" || (dialog.kind === "cancel" && refund);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="booking-dialog-title"
      className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] w-[min(520px,calc(100%-32px))] overflow-y-auto rounded-[28px] bg-white p-0 text-ink shadow-[0_24px_64px_rgba(0,0,0,0.35)] backdrop:bg-[rgba(42,36,32,0.8)]"
    >
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <h2 id="booking-dialog-title" className="m-0 font-serif text-[30px] font-medium leading-[1.1]">
          {title}
        </h2>
        <p className="m-0 text-[15px] text-ink-soft">
          <strong className="text-ink">{callNames[b.productSlug]}</strong> on {formatIstDateTime(b.startsAt)} for{" "}
          {b.user.name ?? b.user.email} ({b.user.email}), paid {amount}.
        </p>

        {dialog.kind === "cancel" && (
          <>
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className={`${adminUi.label} mb-1.5 p-0`}>Money</legend>
              {[
                { value: false, label: "Cancel, no refund", note: "The customer keeps nothing back." },
                { value: true, label: `Cancel and refund ${amount}`, note: "Back to their card, UPI or bank in 5–7 working days." },
              ].map((o) => (
                <label
                  key={String(o.value)}
                  className="flex cursor-pointer items-start gap-2.5 rounded-[14px] border border-field bg-white p-3.5 has-[:checked]:border-ink has-[:checked]:bg-peach"
                >
                  <input
                    type="radio"
                    name="refund"
                    checked={refund === o.value}
                    onChange={() => setRefund(o.value)}
                    className="mt-1 accent-ink"
                  />
                  <span>
                    <span className="block text-[15px] font-semibold">{o.label}</span>
                    <span className="block text-sm text-ink-soft">{o.note}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cancel-reason" className={adminUi.label}>
                Reason <span className="font-normal text-ink-soft">(the customer sees it in Cal.com&apos;s email)</span>
              </label>
              <select
                id="cancel-reason"
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
                className={adminUi.input}
              >
                {reasons.map((r) => (
                  <option key={r}>{r}</option>
                ))}
                <option value="Other">Other (type it)</option>
              </select>
              {preset === "Other" && (
                <input
                  aria-label="Reason"
                  value={other}
                  maxLength={300}
                  onChange={(e) => setOther(e.target.value)}
                  placeholder="e.g. Moved to a coaching plan"
                  className={adminUi.input}
                />
              )}
            </div>
          </>
        )}

        {dialog.kind === "no-refund" && (
          <p className="m-0 text-[15px] text-ink-soft">
            The call stays cancelled and the payment is kept. It leaves the &ldquo;decide refund&rdquo; list.
          </p>
        )}

        {willRefund && consultation && (
          <p className="m-0 rounded-2xl bg-cream p-3.5 text-sm text-rust-dark">
            The consultation is <strong>non-refundable</strong> by your policy. Refund only if Pragy cancelled or for a
            special reason.
          </p>
        )}
        {willRefund && <p className="m-0 text-sm text-ink-soft">Razorpay keeps its fee. This can&apos;t be undone.</p>}

        {error && (
          <p role="alert" className="m-0 rounded-2xl bg-cream p-3.5 text-sm text-rust-dark">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className={`${adminUi.smallButton()} bg-white`}>
            Go back
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy || (dialog.kind === "cancel" && reason.length < 3)}
            className={adminUi.smallButton("dark")}
          >
            {busy
              ? "Working…"
              : dialog.kind === "cancel"
                ? refund
                  ? `Yes, cancel and refund ${amount}`
                  : "Yes, cancel without refund"
                : dialog.kind === "refund"
                  ? `Yes, refund ${amount}`
                  : "Yes, no refund"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
