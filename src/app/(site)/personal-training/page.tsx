import type { Metadata } from "next";
import FaqList from "@/components/FaqList";
import JsonLd from "@/components/JsonLd";
import { coachingFaqs } from "@/content/faqs";
import { pageMetadata } from "@/lib/seo";
import { coachingGraph } from "@/lib/structured-data";
import PersonalTraining from "@/components/landing/PersonalTraining";

export const metadata: Metadata = pageMetadata({
  title: "Personal Looksmaxing Coaching",
  description:
    "Apply for one-on-one looksmaxing coaching with Pragy Gurjar and the Acenshun team: a plan for your physique, skin, hair and grooming, with ongoing guidance.",
  path: "/personal-training",
});

export default function PersonalTrainingPage() {
  return (
    <>
      <JsonLd data={coachingGraph} />
      <PersonalTraining asPage />
      <div className="px-6 pb-20 md:pb-26">
        <FaqList questions={coachingFaqs} />
      </div>
    </>
  );
}
