"use client";

import { useEffect, useState } from "react";
import { adminUi } from "@/components/admin/AdminShell";
import {
  adminApi,
  type AdminPtLead,
  type AdminPtLeadPage,
  downloadCsv,
  formatIstDateTime,
  type LeadStatus,
  leadStatusLabel,
  manageApi,
  sourceText,
} from "@/lib/admin";

const statuses = Object.keys(leadStatusLabel) as LeadStatus[];

const statusStyle: Record<LeadStatus, string> = {
  NEW: "bg-peach",
  CONTACTED: "bg-sand",
  BOUGHT: "bg-ink text-white",
  NOT_INTERESTED: "border border-line",
};

/** The budget answer in short (the form asked about ₹10,000 a month until 28 Dec 2026, now ₹5,000). Empty = they stopped after step 1 (or used the old form). */
const budgetText = (ok: boolean | null) => (ok === null ? "" : ok ? "Yes, fits" : "Not right now");

/** The step 2 answers a person gave, as [question, answer]. */
function answers(l: AdminPtLead): [string, string][] {
  const all: [string, string | null][] = [
    ["Bothers them most", l.concern],
    ["Body goal", l.bodyGoal],
    ["Trains", l.training],
    ["Wants to start", l.startWhen],
    ["Health", l.healthNote],
  ];
  return all.filter((a): a is [string, string] => Boolean(a[1]));
}

/** Admin: personal coaching applications, with the team's status for each. */
export default function AdminPtLeads({ onError }: { onError: (e: unknown) => void }) {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<LeadStatus | "">("");
  const [reload, setReload] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; data: AdminPtLeadPage } | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const key = `${page}|${filter}|${reload}`;
  const result = loaded?.data ?? null;
  const loading = loaded?.key !== key;
  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;

  useEffect(() => {
    let current = true;
    const k = `${page}|${filter}|${reload}`;
    adminApi.ptLeads(page, filter || undefined).then((data) => {
      if (current) setLoaded({ key: k, data });
    }, onError);
    return () => {
      current = false;
    };
  }, [page, filter, reload, onError]);

  /** Shows a lead's status in the list right away (the save carries on in the background). */
  function showStatus(id: string, status: LeadStatus) {
    setLoaded((prev) =>
      prev ? { ...prev, data: { ...prev.data, leads: prev.data.leads.map((l) => (l.id === id ? { ...l, status } : l)) } } : prev,
    );
  }

  async function setStatus(id: string, status: LeadStatus) {
    const before = result?.leads.find((l) => l.id === id)?.status;
    showStatus(id, status);
    setSaving(id);
    try {
      await manageApi.setLeadStatus(id, status);
      // With a status filter on, the lead may no longer belong in this list.
      if (filter) setReload((r) => r + 1);
    } catch (e) {
      if (before) showStatus(id, before);
      onError(e);
    }
    setSaving((current) => (current === id ? null : current));
  }

  async function download() {
    setDownloading(true);
    try {
      const { leads } = await manageApi.exportLeads();
      downloadCsv(`coaching-applications-${new Date().toISOString().slice(0, 10)}.csv`, [
        ["Applied (IST)", "Name", "Email", "Phone", "Age", "Height (cm)", "Weight (kg)", "Wants to improve", "Budget", "Bothers them most", "Body goal", "Trains", "Wants to start", "Status", "Came from", "Campaign"],
        ...leads.map((l) => [
          formatIstDateTime(l.createdAt),
          l.name,
          l.email,
          l.phone,
          l.age,
          l.heightCm,
          l.weightKg,
          l.improve.join(", "),
          budgetText(l.budgetOk),
          l.concern,
          l.bodyGoal,
          l.training,
          l.startWhen,
          leadStatusLabel[l.status],
          l.source ?? "",
          l.campaign ?? "",
        ]),
      ]);
    } catch (e) {
      onError(e);
    }
    setDownloading(false);
  }

  return (
    <section id="pt-leads" aria-labelledby="admin-pt-leads" className="flex scroll-mt-6 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="admin-pt-leads" className={adminUi.sectionTitle}>
            Coaching applications
          </h2>
          <p className="m-0 text-sm text-ink-soft">
            Saved as soon as someone finishes step 1 of the coaching form, even if they never send the WhatsApp message. No
            budget means they stopped there. Health answers are private, so they are not in the CSV. Set the status as your team works on each one.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="lead-filter" className={adminUi.label}>
              Show
            </label>
            <select
              id="lead-filter"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value as LeadStatus | "");
                setPage(1);
              }}
              className={`${adminUi.input} w-[200px]`}
            >
              <option value="">All applications</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {leadStatusLabel[s]}
                </option>
              ))}
            </select>
          </div>
          <button type="button" onClick={download} disabled={downloading} className={`${adminUi.smallButton()} bg-white`}>
            {downloading ? "Preparing…" : "Download all (CSV)"}
          </button>
        </div>
      </div>

      <div className="relative overflow-x-auto rounded-3xl border border-line bg-white">
        <table className={`${adminUi.table} min-w-[1000px]`}>
          <thead>
            <tr className="border-b border-line text-[13px] text-ink-soft">
              <th scope="col" className={adminUi.th}>Applied</th>
              <th scope="col" className={adminUi.th}>Name</th>
              <th scope="col" className={adminUi.th}>Contact</th>
              <th scope="col" className={adminUi.th}>Age, height, weight</th>
              <th scope="col" className={adminUi.th}>Wants to improve</th>
              <th scope="col" className={adminUi.th}>Budget</th>
              <th scope="col" className={adminUi.th}>Status</th>
            </tr>
          </thead>
          <tbody aria-busy={loading}>
            {result?.leads.map((l) => (
              <tr key={l.id} className="border-b border-line align-top last:border-0">
                <td className={`${adminUi.td} whitespace-nowrap`}>{formatIstDateTime(l.createdAt)}</td>
                <td className={adminUi.td}>
                  <span className="block font-semibold">{l.name}</span>
                  {l.source && <span className="block text-ink-soft">From {sourceText(l.source, l.campaign)}</span>}
                </td>
                <td className={adminUi.td}>
                  <span className="block whitespace-nowrap font-semibold">
                    {l.phone ?? <span className="font-normal text-ink-soft">No phone number</span>}
                  </span>
                  <span className="block break-all">{l.email}</span>
                </td>
                <td className={`${adminUi.td} whitespace-nowrap`}>
                  {l.age} yrs
                  <span className="block">{l.heightCm} cm</span>
                  <span className="block">{l.weightKg} kg</span>
                </td>
                <td className={`${adminUi.td} min-w-[250px]`}>
                  {l.improve.join(", ")}
                  {answers(l).length > 0 && (
                    <dl className="m-0 mt-1.5 flex flex-col gap-0.5 text-[13px]">
                      {answers(l).map(([question, answer]) => (
                        <div key={question}>
                          <dt className="inline text-ink-soft">{question}: </dt>
                          <dd className="m-0 inline break-words">{answer}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </td>
                <td className={`${adminUi.td} whitespace-nowrap`}>
                  {budgetText(l.budgetOk) || <span className="text-ink-soft">—</span>}
                </td>
                <td className={adminUi.td}>
                  <label className="sr-only" htmlFor={`lead-${l.id}`}>
                    Status for {l.name}
                  </label>
                  <select
                    id={`lead-${l.id}`}
                    value={l.status}
                    aria-busy={saving === l.id}
                    onChange={(e) => setStatus(l.id, e.target.value as LeadStatus)}
                    className={`min-h-11 cursor-pointer rounded-full px-3 font-sans text-sm font-semibold ${statusStyle[l.status]}`}
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {leadStatusLabel[s]}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {result && result.leads.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink-soft">
                  {filter ? `No applications marked “${leadStatusLabel[filter]}”.` : "No applications yet."}
                </td>
              </tr>
            )}
            {!result && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink-soft">
                  Loading applications…
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {result && result.total > result.pageSize && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
          <span role="status">
            {result.total} applications · page {result.page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
              className={`${adminUi.smallButton()} bg-white`}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className={`${adminUi.smallButton()} bg-white`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
