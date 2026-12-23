import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Consultation from "@/components/landing/Consultation";
import Courses from "@/components/landing/Courses";
import Faq from "@/components/landing/Faq";
import Hero from "@/components/landing/Hero";
import Journey from "@/components/landing/Journey";
import PersonalTraining from "@/components/landing/PersonalTraining";
import Results from "@/components/landing/Results";
import TeamCall from "@/components/landing/TeamCall";
import Trainer from "@/components/landing/Trainer";
import { pageMetadata } from "@/lib/seo";
import { siteGraph } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Looksmaxing Coaching & Courses in India | Acenshun",
  description:
    "Acenshun, founded by Pragy Gurjar, helps you improve your looks with a plan: physique, face, skin, hair, grooming, posture and style. Courses, calls and coaching.",
  path: "/",
  fullTitle: true,
});

// Section order and wording follow the "Version D – French Beige" design.
export default function Home() {
  return (
    <>
      <JsonLd data={siteGraph} />
      <Hero />
      <Trainer />
      <Journey />
      <Results />
      <Courses />
      <TeamCall />
      <Consultation />
      <PersonalTraining />
      <Faq />
    </>
  );
}
