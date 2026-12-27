import { planComparison, ptPlans } from "@/content/pt-plans";

/** The recommended plan's column. */
const highlight = (i: number) => (ptPlans[i].id === "hero" ? "bg-peach" : "");

function Tick() {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label="Yes" className="inline-block h-4 w-4 align-middle text-join">
      <path d="M4 12.6l5.2 5.2L20 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function No() {
  return (
    <>
      <span aria-hidden="true">–</span>
      <span className="sr-only">No</span>
    </>
  );
}

/**
 * All four plans side by side. Phones get a smaller chart with short words, so
 * the whole of it fits one screen; laptops the full one.
 */
export default function PlanComparison() {
  return (
    <>
      <div className="flex flex-col gap-2.5 md:hidden">
        <div className="-mx-2 overflow-hidden rounded-[20px] border border-sand bg-white">
          <table className="w-full table-fixed border-collapse text-center text-xs leading-[1.2]">
            <thead>
              <tr className="h-[38px] border-b border-line">
                <td className="w-[29%]" />
                {ptPlans.map((p, i) => (
                  <th key={p.id} scope="col" className={`px-0 font-bold max-[350px]:text-[11px] ${highlight(i)}`}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {planComparison.map((row) => (
                <tr key={row.label} className="h-[39px] border-b border-line last:border-0">
                  <th scope="row" className="py-1.5 pl-2.5 pr-0.5 text-left font-semibold">
                    {row.short}
                  </th>
                  {(row.shortCells ?? row.cells).map((c, i) => (
                    <td key={i} className={`px-0.5 py-1.5 ${row.strong ? "font-bold" : ""} ${highlight(i)}`}>
                      {c === true ? <Tick /> : c === false ? <No /> : c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 text-[13px] text-ink-soft">Full = made fully for you.</p>
      </div>

      <div className="hidden overflow-hidden rounded-[28px] border border-sand bg-white md:block">
        <table className="w-full table-fixed border-collapse text-center text-[15px] leading-[1.35]">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="w-[32%] px-4.5 py-4 text-left font-semibold">
                What you get
              </th>
              {ptPlans.map((p, i) => (
                <th key={p.id} scope="col" className={`px-2 py-4 font-serif text-2xl font-semibold leading-[1.1] ${highlight(i)}`}>
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {planComparison.map((row) => (
              <tr key={row.label} className="border-b border-line last:border-0">
                <th scope="row" className="px-4.5 py-[15px] text-left font-semibold">
                  {row.label}
                </th>
                {row.cells.map((c, i) => (
                  <td key={i} className={`px-2 py-[15px] ${row.strong ? "font-bold" : ""} ${highlight(i)}`}>
                    {c === true ? "Yes" : c === false ? <No /> : c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
