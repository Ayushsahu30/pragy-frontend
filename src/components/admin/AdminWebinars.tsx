"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import WebinarPeople from "@/components/admin/WebinarPeople";
import AdminShell, { adminErrorMessage, adminUi } from "@/components/admin/AdminShell";
import {
  type AdminWebinar,
  formatIstDateTime,
  istInputToIso,
  isoToIstInput,
  manageApi,
} from "@/lib/admin";
import WebinarPrice from "@/components/webinar/WebinarPrice";
import { prices } from "@/content/prices";

const statusLabel: Record<AdminWebinar["status"], string> = {
  UPCOMING: "Upcoming",
  FINISHED: "Finished",
  CANCELLED: "Cancelled",
};

const seatsOf = (w: AdminWebinar) => w.seatsSold + w.freeSeats;

/** Admin: schedule, edit and cancel webinars; see who has a seat. */
export default function AdminWebinars() {
  return (
    <AdminShell
      title="Webinars"
      intro="Schedule a webinar and it appears on the webinar page for booking. Times are Indian time (IST). Everyone with a seat gets the joining link by email, and reminders 1 day and 1 hour before. Paid: people log in and pay, and also see the link on the webinar page. Free: people book with only their email."
    >
      <WebinarsContent />
    </AdminShell>
  );
}

function WebinarsContent() {
  const [webinars, setWebinars] = useState<AdminWebinar[] | null>(null);
  const [editing, setEditing] = useState<AdminWebinar | "new" | null>(null);
  /** The webinar whose people are listed. */
  const [peopleOf, setPeopleOf] = useState<AdminWebinar | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);

  const handleError = useCallback((e: unknown) => setError(adminErrorMessage(e)), []);

  useEffect(() => {
    manageApi.webinars().then((r) => setWebinars(r.webinars), handleError);
  }, [reload, handleError]);

  async function cancel(w: AdminWebinar) {
    const free =
      w.freeSeats > 0
        ? ` The ${w.freeSeats} ${w.freeSeats === 1 ? "person" : "people"} with a free seat will get an email that it is cancelled.`
        : "";
    const sold =
      w.seatsSold > 0
        ? ` The ${w.seatsSold} ${w.seatsSold === 1 ? "person" : "people"} who bought a seat will get an email that it is cancelled and that they will be refunded. Nobody is refunded automatically: refund each one yourself in Orders & refunds.`
        : "";
    if (!window.confirm(`Cancel “${w.title}”? People can no longer book it.${sold}${free}`)) return;
    setError("");
    try {
      const result = await manageApi.updateWebinar(w.id, { status: "CANCELLED" });
      const emailed = result.buyersEmailed ?? 0;
      setNotice(
        `“${w.title}” is cancelled.${emailed > 0 ? ` Emailing ${emailed} ${emailed === 1 ? "person" : "people"} now.${w.seatsSold > 0 ? " Next: refund each buyer in Orders & refunds (filter by Webinar)." : ""}` : ""}`,
      );
      setReload((r) => r + 1);
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <section aria-label="Webinars" className="flex flex-col gap-4">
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

      {editing ? (
        <WebinarForm
          webinar={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={(w, created) => {
            setEditing(null);
            setNotice(created ? `“${w.title}” is scheduled and open for booking.` : `“${w.title}” is saved.`);
            setReload((r) => r + 1);
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setNotice("");
            setEditing("new");
          }}
          className={`${adminUi.smallButton("dark")} self-start`}
        >
          Schedule a webinar
        </button>
      )}

      {peopleOf && <WebinarPeople key={peopleOf.id} webinar={peopleOf} onClose={() => setPeopleOf(null)} />}

      <div className="relative overflow-x-auto rounded-3xl border border-line bg-white">
        <table className={`${adminUi.table} min-w-[860px]`}>
          <thead>
            <tr className="border-b border-line text-[13px] text-ink-soft">
              <th scope="col" className={adminUi.th}>When (IST)</th>
              <th scope="col" className={adminUi.th}>Title</th>
              <th scope="col" className={`${adminUi.th} text-right`}>Price</th>
              <th scope="col" className={`${adminUi.th} text-right`}>Seats</th>
              <th scope="col" className={adminUi.th}>Status</th>
              <th scope="col" className={adminUi.th}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {webinars?.map((w) => {
              const now = new Date().getTime();
              const start = new Date(w.startsAt).getTime();
              const past = start <= now;
              // Over once its length has passed (e.g. 90 minutes after the start).
              const ended = w.status === "FINISHED" || start + w.durationMinutes * 60_000 <= now;
              return (
                <tr key={w.id} className="border-b border-line align-top last:border-0">
                  <td className={`${adminUi.td} whitespace-nowrap`}>
                    {formatIstDateTime(w.startsAt)}
                    <span className="block text-ink-soft">{w.durationMinutes} min</span>
                  </td>
                  <td className={adminUi.td}>
                    <span className="font-semibold">{w.title}</span>
                    <span className="block text-ink-soft">
                      {w.meetingUrl ? "Meeting link added" : "No meeting link yet"}
                    </span>
                  </td>
                  <td className={`${adminUi.td} text-right tabular-nums`}>
                    <WebinarPrice webinar={w} crossedClass="text-ink-soft" />
                  </td>
                  <td className={`${adminUi.td} text-right tabular-nums`}>{seatsOf(w)}</td>
                  <td className={adminUi.td}>
                    <span
                      className={`${adminUi.badge} ${w.status === "CANCELLED" ? "bg-sand" : past ? "border border-line" : "bg-peach"}`}
                    >
                      {w.status === "UPCOMING" ? (ended ? "Finished" : past ? "Live now" : statusLabel.UPCOMING) : statusLabel[w.status]}
                    </span>
                  </td>
                  <td className={adminUi.td}>
                    <div className="flex flex-wrap justify-end gap-2">
                      {w.status !== "CANCELLED" && !ended && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotice("");
                            setEditing(w);
                          }}
                          className={`${adminUi.smallButton()} bg-white`}
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPeopleOf(w)}
                        disabled={seatsOf(w) === 0}
                        className={`${adminUi.smallButton()} bg-white`}
                      >
                        See people
                      </button>
                      {w.status === "UPCOMING" && !past && (
                        <button type="button" onClick={() => cancel(w)} className={`${adminUi.smallButton()} bg-white`}>
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {webinars && webinars.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-soft">
                  No webinars yet.
                </td>
              </tr>
            )}
            {!webinars && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-soft">
                  Loading webinars…
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Create a webinar, or edit one (only the changed fields are sent). */
function WebinarForm({
  webinar,
  onCancel,
  onSaved,
}: {
  webinar: AdminWebinar | null;
  onCancel: () => void;
  onSaved: (w: AdminWebinar, created: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [isFree, setIsFree] = useState(webinar?.isFree ?? false);
  /** Once people have seats it stays Free or Paid (checked again on the server). */
  const locked = webinar !== null && seatsOf(webinar) > 0;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (k: string) => String(data.get(k) ?? "").trim();
    const paise = (key: string) => Math.round(Number(read(key)) * 100);
    const normal = paise("normalPrice");
    const input = {
      title: read("title"),
      startsAt: istInputToIso(read("startsAt")),
      durationMinutes: Number(read("duration")),
      pricePaise: isFree ? normal : paise("price"),
      normalPricePaise: isFree ? null : normal,
      isFree,
      meetingUrl: read("meetingUrl") || null,
    };
    setBusy(true);
    setError("");
    try {
      const saved = webinar ? await manageApi.updateWebinar(webinar.id, input) : await manageApi.createWebinar(input);
      onSaved(saved, !webinar);
    } catch (e) {
      setError(adminErrorMessage(e));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${adminUi.card} flex flex-col gap-4`}>
      <h2 className="m-0 font-serif text-[28px] font-medium leading-[1.15]">
        {webinar ? "Edit webinar" : "Schedule a webinar"}
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="w-title" className={adminUi.label}>
            Title
          </label>
          <input
            id="w-title"
            name="title"
            required
            minLength={3}
            maxLength={120}
            defaultValue={webinar?.title ?? "Live webinar with Pragy"}
            className={adminUi.input}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="w-start" className={adminUi.label}>
            Date and time <span className="font-normal text-ink-soft">(IST)</span>
          </label>
          <input
            id="w-start"
            name="startsAt"
            type="datetime-local"
            required
            defaultValue={webinar ? isoToIstInput(webinar.startsAt) : undefined}
            className={adminUi.input}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="w-duration" className={adminUi.label}>
            Length <span className="font-normal text-ink-soft">(minutes)</span>
          </label>
          <input
            id="w-duration"
            name="duration"
            type="number"
            required
            min={15}
            max={600}
            defaultValue={webinar?.durationMinutes ?? 90}
            className={adminUi.input}
          />
        </div>
        <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
          <legend className={`${adminUi.label} mb-1.5 p-0`}>Who pays?</legend>
          <div className="flex min-h-12 items-center gap-5 text-[15px]">
            {[
              { label: "Paid", value: false },
              { label: "Free", value: true },
            ].map((choice) => (
              <label key={choice.label} className={`flex items-center gap-2 ${locked ? "text-ink-soft" : "cursor-pointer"}`}>
                <input
                  type="radio"
                  name="who-pays"
                  checked={isFree === choice.value}
                  onChange={() => setIsFree(choice.value)}
                  disabled={locked}
                  className="m-0 h-[18px] w-[18px] accent-ink"
                />
                {choice.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="w-normal" className={adminUi.label}>
            Normal price <span className="font-normal text-ink-soft">(₹)</span>
          </label>
          <input
            id="w-normal"
            name="normalPrice"
            type="number"
            required
            min={isFree ? 0 : 1}
            step="1"
            aria-describedby="w-normal-hint"
            defaultValue={webinar ? (webinar.normalPricePaise ?? webinar.pricePaise) / 100 : prices.webinar.amount}
            className={adminUi.input}
          />
          <span id="w-normal-hint" className="text-[13px] text-ink-soft">
            {isFree
              ? "Shown crossed out next to “Free”. Use a price you really charge for other webinars, or 0 to show only “Free”."
              : "Shown crossed out when people pay less. Use a price you really charge for other webinars."}
          </span>
        </div>
        {!isFree && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="w-price" className={adminUi.label}>
              Price people pay <span className="font-normal text-ink-soft">(₹)</span>
            </label>
            <input
              id="w-price"
              name="price"
              type="number"
              required
              min={1}
              step="1"
              defaultValue={webinar ? webinar.pricePaise / 100 : prices.webinar.amount}
              className={adminUi.input}
            />
          </div>
        )}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="w-link" className={adminUi.label}>
            Joining link <span className="font-normal text-ink-soft">(YouTube Live, Google Meet, Teams or Zoom; can be added later)</span>
          </label>
          <input
            id="w-link"
            name="meetingUrl"
            type="url"
            pattern="https://.*"
            placeholder="https://…"
            defaultValue={webinar?.meetingUrl ?? ""}
            className={adminUi.input}
          />
        </div>
      </div>
      {webinar && locked && (
        <p className="m-0 text-sm text-ink-soft">
          {seatsOf(webinar) === 1 ? "1 person already has a seat" : `${seatsOf(webinar)} people already have a seat`}, so it stays{" "}
          {webinar.isFree ? "free" : "paid. A new price only applies to new buyers"}. If you move the date, tell them yourself:
          they don’t get an email about it. A new joining link goes out with the reminders.
        </p>
      )}
      {error && (
        <p role="alert" className="m-0 rounded-2xl bg-cream p-3.5 text-sm text-rust-dark">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={adminUi.smallButton("dark")}>
          {busy ? "Saving…" : webinar ? "Save changes" : "Schedule"}
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className={`${adminUi.smallButton()} bg-white`}>
          Cancel
        </button>
      </div>
    </form>
  );
}
