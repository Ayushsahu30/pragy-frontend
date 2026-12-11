"use client";

import { useEffect, useState } from "react";
import { adminUi } from "@/components/admin/AdminShell";
import { manageApi, type SalesReport, type SourceCount, type SourceSales } from "@/lib/admin";
import { formatPaise } from "@/lib/payments";

const dayLabel = (date: string) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

/** Admin: paid sales by product and by day (refunds not counted), in Indian time. */
export default function AdminSales({ onError }: { onError: (e: unknown) => void }) {
  const [days, setDays] = useState(30);
  const [report, setReport] = useState<SalesReport | null>(null);
  const [touch, setTouch] = useState<"last" | "first">("last");

  useEffect(() => {
    let current = true;
    manageApi.sales(days).then((r) => current && setReport(r), onError);
    return () => {
      current = false;
    };
  }, [days, onError]);

  const salesDays = report ? [...report.byDay].reverse().filter((d) => d.count > 0) : [];

  return (
    <section aria-labelledby="admin-sales" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="admin-sales" className={adminUi.sectionTitle}>
            Sales
          </h2>
          <p className="m-0 text-sm text-ink-soft">
            {report
              ? `${formatPaise(report.totalPaise)} from ${report.count} paid ${report.count === 1 ? "order" : "orders"}. Refunded orders are not counted; manual orders are.`
              : "Loading…"}
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sales-days" className={adminUi.label}>
            Period
          </label>
          <select
            id="sales-days"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className={`${adminUi.input} w-[200px]`}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 12 months</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="relative overflow-x-auto rounded-3xl border border-line bg-white">
          <table className={adminUi.table}>
            <caption className="px-4 pt-4 text-left text-sm font-semibold">By product</caption>
            <thead>
              <tr className="border-b border-line text-[13px] text-ink-soft">
                <th scope="col" className={adminUi.th}>Product</th>
                <th scope="col" className={`${adminUi.th} text-right`}>Orders</th>
                <th scope="col" className={`${adminUi.th} text-right`}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {report?.byProduct.map((p) => (
                <tr key={p.slug} className="border-b border-line last:border-0">
                  <td className={adminUi.td}>{p.name}</td>
                  <td className={`${adminUi.td} text-right tabular-nums`}>{p.count}</td>
                  <td className={`${adminUi.td} text-right font-semibold tabular-nums`}>{formatPaise(p.paise)}</td>
                </tr>
              ))}
              {report && report.byProduct.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-ink-soft">
                    No sales in this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="relative max-h-[420px] overflow-auto rounded-3xl border border-line bg-white">
          <table className={adminUi.table}>
            <caption className="px-4 pt-4 text-left text-sm font-semibold">By day (days with sales)</caption>
            <thead>
              <tr className="border-b border-line text-[13px] text-ink-soft">
                <th scope="col" className={adminUi.th}>Day</th>
                <th scope="col" className={`${adminUi.th} text-right`}>Orders</th>
                <th scope="col" className={`${adminUi.th} text-right`}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {salesDays.map((d) => (
                <tr key={d.date} className="border-b border-line last:border-0">
                  <td className={`${adminUi.td} whitespace-nowrap`}>{dayLabel(d.date)}</td>
                  <td className={`${adminUi.td} text-right tabular-nums`}>{d.count}</td>
                  <td className={`${adminUi.td} text-right font-semibold tabular-nums`}>{formatPaise(d.paise)}</td>
                </tr>
              ))}
              {report && salesDays.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-ink-soft">
                    No sales in this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-lg font-semibold">Where people came from</h3>
          <p className="m-0 max-w-[640px] text-sm text-ink-soft">
            From the link they arrived by (e.g. ?utm_source=instagram&amp;utm_medium=story), or the website that sent
            them. Online orders only. &ldquo;unknown&rdquo; = before this was switched on, or the link was not seen.
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sales-touch" className={adminUi.label}>
            Count sales by
          </label>
          <select
            id="sales-touch"
            value={touch}
            onChange={(e) => setTouch(e.target.value as "last" | "first")}
            className={`${adminUi.input} w-[240px]`}
          >
            <option value="last">Latest link before buying</option>
            <option value="first">First link that ever brought them</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SourceTable
          caption="Sales by source"
          rows={report ? (touch === "last" ? report.bySource : report.byFirstSource) : null}
          withAmount
        />
        <SourceTable caption="Coaching applications by source" rows={report?.leadsBySource ?? null} />
        <SourceTable caption="New accounts by source" rows={report?.signupsBySource ?? null} />
        <SourceTable
          caption={
            report
              ? `Skool “Join the Community” clicks: ${report.skoolClicks.total} (${report.skoolClicks.loggedIn} logged in)`
              : "Skool “Join the Community” clicks"
          }
          rows={report?.skoolClicks.bySource ?? null}
        />
      </div>
    </section>
  );
}

/** One "by source" table. */
function SourceTable({
  caption,
  rows,
  withAmount = false,
}: {
  caption: string;
  rows: (SourceCount | SourceSales)[] | null;
  withAmount?: boolean;
}) {
  return (
    <div className="relative max-h-[420px] overflow-auto rounded-3xl border border-line bg-white">
      <table className={adminUi.table}>
        <caption className="px-4 pt-4 text-left text-sm font-semibold">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-[13px] text-ink-soft">
            <th scope="col" className={adminUi.th}>Source</th>
            <th scope="col" className={`${adminUi.th} text-right`}>{withAmount ? "Orders" : "Count"}</th>
            {withAmount && <th scope="col" className={`${adminUi.th} text-right`}>Amount</th>}
          </tr>
        </thead>
        <tbody>
          {rows?.map((r) => (
            <tr key={r.source} className="border-b border-line last:border-0">
              <td className={`${adminUi.td} break-words`}>{r.source}</td>
              <td className={`${adminUi.td} text-right tabular-nums`}>{r.count}</td>
              {withAmount && (
                <td className={`${adminUi.td} text-right font-semibold tabular-nums`}>
                  {formatPaise("paise" in r ? r.paise : 0)}
                </td>
              )}
            </tr>
          ))}
          {rows && rows.length === 0 && (
            <tr>
              <td colSpan={withAmount ? 3 : 2} className="px-4 py-6 text-center text-ink-soft">
                Nothing in this period.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
