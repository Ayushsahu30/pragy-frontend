"use client";

import { useEffect, useState } from "react";
import AdminShell, { adminErrorMessage, adminUi } from "@/components/admin/AdminShell";
import {
  type CoachingClient,
  formatIstDateTime,
  manageApi,
  type SkoolAccess,
  skoolAccessLabel,
} from "@/lib/admin";

/** From this many days before the end, a client is shown as "ending soon". */
const SOON_DAYS = 7;

const statuses = Object.keys(skoolAccessLabel) as SkoolAccess[];

const statusStyle: Record<SkoolAccess, string> = {
  NOT_GIVEN: "bg-peach",
  GIVEN: "bg-ink text-white",
  REVOKED: "border border-line",
};

/** The calendar day in India, as a number, so "ends tomorrow" follows the date and not the hour. */
const istDay = (time: number) => Math.floor((time + 5.5 * 3_600_000) / 86_400_000);

/** Days until the end (negative = days since); null when it never ends. */
const daysLeft = (p: CoachingClient, now: number) =>
  p.endsAt === null ? null : istDay(new Date(p.endsAt).getTime()) - istDay(now);

const isSoon = (p: CoachingClient, now: number) => {
  const days = daysLeft(p, now);
  return !p.ended && days !== null && days <= SOON_DAYS;
};

/** "Ends in 3 days", "Ended yesterday". */
function whenText(p: CoachingClient, now: number) {
  const days = daysLeft(p, now);
  if (days === null) return "No end";
  if (p.ended) return days >= 0 ? "Ended today" : days === -1 ? "Ended yesterday" : `Ended ${-days} days ago`;
  return days <= 0 ? "Ends today" : days === 1 ? "Ends tomorrow" : `Ends in ${days} days`;
}

/** What the team still has to do in Skool, if anything. */
function toDo(p: CoachingClient): "give" | "remove" | null {
  if (p.ended) return p.skoolAccess === "GIVEN" ? "remove" : null;
  return p.skoolAccess === "GIVEN" || !p.skoolIncluded ? null : "give";
}

/** People to act on first, then running coaching (first to end first), then the finished ones (latest first). */
function sorted(people: CoachingClient[]) {
  const rank = (p: CoachingClient) => (toDo(p) ? 0 : p.ended ? 2 : 1);
  const end = (p: CoachingClient) => (p.endsAt ? new Date(p.endsAt).getTime() : Number.MAX_SAFE_INTEGER);
  return [...people].sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? end(b) - end(a) : end(a) - end(b)));
}

/**
 * Admin: everyone with personal coaching, when it ends, and their free Skool
 * access. Skool and this website are not connected: the team invites and
 * removes people in Skool by hand and keeps the status here.
 */
export default function AdminCoaching() {
  return (
    <AdminShell
      title="Coaching & Skool"
      intro="Everyone who bought personal coaching, when it ends, and whether they have access to the Skool community (part of Hero, Diamond and the older plans). Changing the status here does not change anything in Skool: invite or remove the person there first."
    >
      <CoachingContent />
    </AdminShell>
  );
}

function CoachingContent() {
  const [loaded, setLoaded] = useState<{ people: CoachingClient[]; at: number } | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<SkoolAccess | "">("");

  useEffect(() => {
    let current = true;
    manageApi.coachingClients().then(
      (data) => {
        if (current) setLoaded({ people: sorted(data.people), at: Date.now() });
      },
      (e: unknown) => {
        if (current) setError(adminErrorMessage(e));
      },
    );
    return () => {
      current = false;
    };
  }, []);

  /** Shows the new status right away; rows keep their place until the page is opened again. */
  function show(userId: string, skoolAccess: SkoolAccess) {
    setLoaded((prev) =>
      prev ? { ...prev, people: prev.people.map((p) => (p.userId === userId ? { ...p, skoolAccess } : p)) } : prev,
    );
  }

  async function change(person: CoachingClient, skoolAccess: SkoolAccess) {
    setError("");
    show(person.userId, skoolAccess);
    try {
      await manageApi.setSkoolAccess(person.userId, skoolAccess);
    } catch (e) {
      show(person.userId, person.skoolAccess);
      setError(adminErrorMessage(e));
    }
  }

  const people = loaded?.people ?? [];
  const shown = filter ? people.filter((p) => p.skoolAccess === filter) : people;
  const counts: [string, number][] = [
    ["Give Skool access", people.filter((p) => toDo(p) === "give").length],
    ["Remove from Skool", people.filter((p) => toDo(p) === "remove").length],
    [`Coaching ends in ${SOON_DAYS} days`, loaded ? people.filter((p) => isSoon(p, loaded.at)).length : 0],
    ["Active coaching clients", people.filter((p) => !p.ended).length],
  ];

  return (
    <>
      <ul className="m-0 grid list-none grid-cols-2 gap-3.5 p-0 xl:grid-cols-4">
        {counts.map(([label, count]) => (
          <li key={label} className={`${adminUi.card} flex flex-col justify-between gap-1`}>
            <span className="text-sm text-ink-soft">{label}</span>
            <span className="font-serif text-[40px] font-medium leading-none">{loaded ? count : "…"}</span>
          </li>
        ))}
      </ul>

      <section aria-labelledby="clients-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="clients-title" className={adminUi.sectionTitle}>
            Coaching clients
          </h2>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="skool-filter" className={adminUi.label}>
              Show
            </label>
            <select
              id="skool-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value as SkoolAccess | "")}
              className={`${adminUi.input} w-[240px]`}
            >
              <option value="">All coaching clients</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {skoolAccessLabel[s]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p role="alert" className={adminUi.error}>
            {error}
          </p>
        )}

        <div className="relative overflow-x-auto rounded-3xl border border-line bg-white">
          <table className={`${adminUi.table} min-w-[940px]`}>
            <thead>
              <tr className="border-b border-line text-[13px] text-ink-soft">
                <th scope="col" className={adminUi.th}>Name</th>
                <th scope="col" className={adminUi.th}>Email and phone</th>
                <th scope="col" className={adminUi.th}>Package</th>
                <th scope="col" className={adminUi.th}>Coaching ends</th>
                <th scope="col" className={adminUi.th}>Skool access</th>
              </tr>
            </thead>
            <tbody>
              {loaded &&
                shown.map((p) => (
                  <tr key={p.userId} className="border-b border-line align-top last:border-0">
                    <td className={`${adminUi.td} font-semibold`}>{p.name ?? "No name yet"}</td>
                    <td className={`${adminUi.td} break-all`}>
                      {p.email}
                      {p.phone && <span className="block text-ink-soft">{p.phone}</span>}
                    </td>
                    <td className={adminUi.td}>{p.product.replace("Personal coaching: ", "")}</td>
                    <td className={`${adminUi.td} whitespace-nowrap`}>
                      <span
                        className={`${adminUi.badge} ${
                          p.ended ? "bg-ink text-white" : isSoon(p, loaded.at) ? "bg-peach" : "border border-line"
                        }`}
                      >
                        {whenText(p, loaded.at)}
                      </span>
                      {p.endsAt && <span className="mt-1 block text-ink-soft">{formatIstDateTime(p.endsAt)}</span>}
                    </td>
                    <td className={adminUi.td}>
                      <label className="sr-only" htmlFor={`skool-${p.userId}`}>
                        Skool access for {p.name ?? p.email}
                      </label>
                      <select
                        id={`skool-${p.userId}`}
                        value={p.skoolAccess}
                        onChange={(e) => change(p, e.target.value as SkoolAccess)}
                        className={`min-h-11 cursor-pointer rounded-full px-3 font-sans text-sm font-semibold ${statusStyle[p.skoolAccess]}`}
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s} className="bg-white text-ink">
                            {skoolAccessLabel[s]}
                          </option>
                        ))}
                      </select>
                      {!p.ended && !p.skoolIncluded && (
                        <span className="mt-1 block text-[13px] text-ink-soft">Not part of this plan</span>
                      )}
                      {toDo(p) && (
                        <span className="mt-1 block text-[13px] font-semibold text-rust-dark">
                          {toDo(p) === "give" ? "To do: invite them in Skool" : "To do: remove them in Skool"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-ink-soft">
                    {!loaded
                      ? error
                        ? "Could not be loaded."
                        : "Loading…"
                      : filter
                        ? `Nobody with “${skoolAccessLabel[filter]}”.`
                        : "No coaching clients yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
