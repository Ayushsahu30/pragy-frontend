import type { Metadata } from "next";
import CoachingForm from "@/components/apply/CoachingForm";
import { pageMetadata } from "@/lib/seo";

/** The personal coaching form. Pragy links here from his Instagram bio, so keep the address. */
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Apply for Personal Coaching",
    description: "Tell us where you are today. It takes about 2 minutes, and applying is free.",
    path: "/apply",
  }),
  // In Google, /personal-training is the page for coaching; this is only its form.
  robots: { index: false, follow: true },
};

export default function ApplyPage() {
  return <CoachingForm />;
}
