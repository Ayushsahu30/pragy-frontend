import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Journey from "@/components/landing/Journey";
import { ButtonLink, Eyebrow, Photo, proseClass } from "@/components/ui";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { aboutGraph } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "About Pragy Gurjar, Looksmaxing Coach",
  description: `Pragy Gurjar is a looksmaxing coach from Indore, India, and the founder of Acenshun. Read his story and how we work. ${site.stats.followers} Instagram followers.`,
  path: "/about",
});

const facts = [
  { label: "Founder", value: site.fullName },
  { label: "Based in", value: "Indore, India. We work online." },
  { label: "Instagram followers", value: site.stats.followers },
  { label: "People coached", value: site.stats.clientsCoached },
].filter((fact) => fact.value);

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutGraph} />
      <section aria-labelledby="about-title" className="px-6 pb-16 pt-12 md:pt-18">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-16 gap-y-10">
          <div className="flex min-w-0 flex-[1.3_1_380px] flex-col items-start gap-6">
            <Eyebrow>About us</Eyebrow>
            <h1
              id="about-title"
              className="m-0 font-serif text-[clamp(44px,6vw,72px)] font-medium leading-none tracking-[-0.01em]"
            >
              {site.fullName}, founder of <em>{site.name}.</em>
            </h1>
            <p className="m-0 max-w-[600px] text-[19px] text-ink-soft">
              {site.fullName} is a looksmaxing coach from Indore, India. He started {site.name} to help people improve their
              overall appearance with a structured, personalised plan. It began with his own transformation: losing
              weight, building muscle, and then learning about skin, grooming, facial aesthetics and posture.
            </p>
            <dl className="m-0 grid w-full grid-cols-1 gap-x-8 border-t border-sand min-[420px]:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col gap-0.5 border-b border-sand py-4">
                  <dt className="text-sm text-ink-soft">{fact.label}</dt>
                  <dd className="m-0 font-semibold">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Photo
            src="/images/meet-pragy-main-photo.jpg"
            alt="Pragy Gurjar, founder of Acenshun, in a blue shirt and white trousers in front of a palace"
            sizes="(min-width: 1024px) 480px, 100vw"
            position="50% 42%"
            className="h-[480px] min-w-0 flex-[1_1_340px] rounded-b-3xl rounded-t-[180px]"
          />
        </div>
      </section>

      <Journey />

      <section aria-label="How we work" className="bg-cream px-6 py-20">
        <div className="mx-auto flex max-w-[760px] flex-col gap-8">
          <div className={proseClass}>
            <h2>What we help with</h2>
            <p>Physique and nutrition, facial aesthetics, skin, hair, grooming, posture and personal style.</p>
            <h2>How we work</h2>
            <p>
              We start by finding the areas where you can improve the most. Then we build a strategy around your situation,
              goals and lifestyle, and help you work on it step by step.
            </p>
            <h2>What we don’t promise</h2>
            <p>
              Results vary from person to person and are not guaranteed. We are coaches, not doctors, so please ask a doctor
              about any health condition.
            </p>
            <h2>Find Pragy online</h2>
            <p>
              Instagram:{" "}
              <a href={site.instagram.url} target="_blank" rel="noopener noreferrer">
                @{site.instagram.handle}
              </a>
              . YouTube:{" "}
              <a href={site.youtube.url} target="_blank" rel="noopener noreferrer">
                @{site.youtube.handle}
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/team-call">Book a discovery session</ButtonLink>
            <ButtonLink href="/personal-training" variant="outline">
              Personal coaching
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
