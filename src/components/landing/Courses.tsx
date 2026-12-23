import PriceTag from "@/components/PriceTag";
import OutboundButton from "@/components/tracking/OutboundButton";
import { ButtonLink, Eyebrow, Section, sectionTitleClass, SectionLabel } from "@/components/ui";
import { prices } from "@/content/prices";
import { products } from "@/content/products";
import { site } from "@/content/site";

/** "What it covers": the course topics in one line of text. */
function Topics({ items }: { items: string[] }) {
  return (
    <p className="m-0 mt-2.5 text-[15px] text-ink">
      <strong className="font-semibold">What it covers:</strong> {items.join("\u00a0· ")}.
    </p>
  );
}

export default function Courses() {
  return (
    <Section id="courses" label="Learn with Pragy" innerClassName="flex flex-wrap gap-x-16 gap-y-10">
      <div className="flex min-w-0 flex-[1_1_300px] flex-col items-start gap-4">
        <SectionLabel>Learn with Pragy</SectionLabel>
        <h2 className={sectionTitleClass}>Everything you need to start improving, at your own pace.</h2>
        <p className="m-0 max-w-[360px] text-ink-soft">
          Access structured educational resources designed to help you understand looksmaxing and apply what you
          learn. Course access is unlocked in your private dashboard after successful payment.
        </p>
      </div>

      <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-4">
        <article className="flex flex-wrap items-center gap-x-7 gap-y-4 rounded-3xl border border-line px-7 py-6">
          <div className="min-w-0 flex-[1_1_260px]">
            <Eyebrow>01 — Reading course</Eyebrow>
            <h3 className="m-0 mb-1 mt-0.5 font-serif text-[34px] font-medium leading-[1.1]">The Acenshun Guidebook</h3>
            <p className="m-0 text-[15px] text-ink-soft">
              A practical introduction to our approach to maximising your looks. Structured educational guide · Learn at your own
              pace · Read inside your private course dashboard · 30-day access.
            </p>
            <Topics items={products.pdfCourse.topics} />
          </div>
          <PriceTag price={prices.pdfCourse} size="text-[52px]" />
          <ButtonLink href="/pdf-course" variant="outline">
            Get the Guidebook
          </ButtonLink>
        </article>

        <article className="flex flex-wrap items-center gap-x-7 gap-y-4 rounded-3xl bg-cream px-7 py-6">
          <div className="min-w-0 flex-[1_1_260px]">
            <Eyebrow>02 — The Complete Experience</Eyebrow>
            <h3 className="m-0 mb-1 mt-0.5 font-serif text-[34px] font-medium leading-[1.1]">Video Course + Community</h3>
            <p className="m-0 text-[15px] text-ink-soft">
              Go beyond reading. Learn through detailed video lessons and become part of the community. Full video course
              · Structured educational modules · Access to our Skool community · Member-only resources and extras · Learn
              at your own pace.
            </p>
            <Topics items={products.videoCourse.topics} />
          </div>
          <PriceTag price={prices.videoCourse} size="text-[52px]" />
          {site.skoolUrl ? (
            <OutboundButton href={site.skoolUrl} target="skool" variant="dark">
              Join the Community
            </OutboundButton>
          ) : (
            <ButtonLink href="/video-course" variant="dark">
              Join the Community
            </ButtonLink>
          )}
        </article>
      </div>
    </Section>
  );
}
