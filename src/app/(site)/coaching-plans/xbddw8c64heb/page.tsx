import type { Metadata } from "next";
import { Suspense } from "react";
import PtPlans from "@/components/payments/PtPlans";

/**
 * Hidden personal coaching plans page. Its address is printed in the brochure:
 * never rename this folder (see PT_PLANS_PATH in src/lib/pt.ts).
 * Nothing on the site links here, and search engines are told not to list it.
 */
export const metadata: Metadata = {
  title: "Personal coaching plans",
  description: "Standard, Premium, Hero and Diamond personal coaching plans with Pragy.",
  robots: { index: false, follow: false, nocache: true },
};

export default function CoachingPlansPage() {
  // Suspense: the page reads ?months= from the address in the browser.
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <PtPlans />
    </Suspense>
  );
}
