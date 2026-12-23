"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui";
import { products } from "@/content/products";
import { ApiError } from "@/lib/auth";
import { courseApi, type CourseInfo } from "@/lib/payments";

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export type MyCourseState =
  | { kind: "loading" }
  | { kind: "none" }
  | { kind: "error" }
  | { kind: "preparing" }
  | { kind: "active"; info: CourseInfo };

/** Loads the user's course; "none" when they have no active access. Shared by "My courses" and the menu. */
export function useMyCourse(enabled: boolean): MyCourseState {
  const [state, setState] = useState<MyCourseState>({ kind: "loading" });
  useEffect(() => {
    if (!enabled) return;
    courseApi.info().then(
      (info) => setState(info.progress.total === 0 ? { kind: "preparing" } : { kind: "active", info }),
      // 403 = no access. Anything else is a real problem, so a buyer never sees their course just disappear.
      (e) => setState({ kind: e instanceof ApiError && e.status === 403 ? "none" : "error" }),
    );
  }, [enabled]);
  return state;
}

/** Dashboard section: the courses the user can open, with their access dates. Hidden when they have none. */
export default function MyCourses({ state, sectionTitle }: { state: MyCourseState; sectionTitle: string }) {
  if (state.kind === "loading" || state.kind === "none") return null;

  return (
    <section id="courses" aria-labelledby="dash-courses" className="flex scroll-mt-6 flex-col gap-4">
      <h2 id="dash-courses" className={sectionTitle}>
        My courses
      </h2>

      {state.kind === "error" ? (
        <p className="m-0 text-[15px] text-ink-soft">Your courses could not be loaded. Please refresh the page.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4">
          <article className="flex flex-col gap-3.5 rounded-3xl border border-line bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-rust">Reading course</p>
                <h3 className="m-0 mt-0.5 font-serif text-[28px] font-medium leading-[1.15]">
                  {state.kind === "active" ? state.info.title : products.pdfCourse.priceLabel}
                </h3>
              </div>
              <span className="flex-none rounded-full bg-peach px-3 py-1 text-xs font-semibold">Active</span>
            </div>
            {state.kind === "preparing" ? (
              <p className="m-0 text-sm text-ink-soft">The course is being prepared and will open here soon.</p>
            ) : (
              <>
                <p className="m-0 text-[15px] text-ink-soft">
                  {state.info.endsAt ? `Access until ${dateFormat.format(new Date(state.info.endsAt))}` : "Access does not expire"}
                  {" · "}
                  {state.info.progress.done} of {state.info.progress.total} lessons done
                </p>
                <Link href="/courses/pdf" className={buttonClass("dark", "mt-auto min-h-[50px] px-5")}>
                  {state.info.progress.done > 0 ? "Continue the course" : "Start the course"}
                </Link>
              </>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
