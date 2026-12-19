import { CheckCircleIcon } from "@/components/icons";
import { ButtonLink, SectionLabel } from "@/components/ui";
import { prices } from "@/content/prices";
import { formatINR } from "@/lib/format";

export default function TeamCall() {
  const price = formatINR(prices.teamCall.amount);

  const points = [
    "Discuss your appearance goals.",
    "Understand which areas need attention.",
    "Get a recommendation on where to start.",
  ];

  const steps = [
    "Pick a time that suits you.",
    `Pay ${price} securely on this website.`,
    "Join a 30-minute Google Meet call with our team.",
  ];

  return (
    <section id="start" aria-label="Discovery session" className="scroll-mt-28 px-6 pb-20 md:pb-26">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-9 rounded-[36px] bg-peach px-[clamp(24px,5vw,72px)] py-14 md:py-16">
        <div className="flex flex-wrap items-stretch justify-between gap-x-12 gap-y-8">
          <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
            <SectionLabel className="text-rust-dark">Not sure where to start?</SectionLabel>
            <h2 className="m-0 max-w-[700px] font-serif text-[clamp(26px,2.8vw,34px)] font-medium leading-[1.2]">
              Let’s figure that out first.
            </h2>
            <p className="m-0 max-w-[600px] text-[19px] text-ink-soft">
              Not everyone needs the same approach. Book a discovery session with our team. We’ll understand your goals,
              assess where you currently stand and help you identify the right course or coaching option.
            </p>
            <p className="m-0 max-w-[600px] text-[19px] text-ink-soft">
              If you join one of our programmes within 15 days of booking, your {price} payment is adjusted against the programme price.
              If you attend the call and decide not to join a programme, you receive a full refund. Ask for it on
              WhatsApp within 15 days of booking. A missed call is not refunded.
            </p>

            {/* Phones and tablets: a short checklist here. Big screens show the three cards at the bottom instead. */}
            <div className="flex flex-col gap-3 lg:hidden">
              <span className="text-[17px] font-semibold">On the call, we’ll help you:</span>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[17px] leading-[1.4]">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircleIcon className="mt-0.5 h-5 w-5 flex-none text-rust [&_circle]:fill-white" />
                    <span>{point.replace(/\.$/, "")}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Price card: fills the right side so it isn't empty above the price. */}
          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-5 rounded-[28px] bg-white p-7 sm:p-8 lg:max-w-[440px]">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">Discovery session</span>
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
                <span className="font-serif text-[72px] font-medium leading-none">{price}</span>
                <span className="inline-block rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-white">
                  100% refundable if you don’t join a programme.
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-5">
              <span className="text-sm font-semibold">How it works</span>
              <ol className="m-0 flex list-none flex-col gap-3 p-0 text-[15px] leading-[1.4]">
                {steps.map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-peach text-[13px] font-semibold">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <ButtonLink href="/team-call" variant="rust" className="mt-auto w-full justify-center">
              Book Your Discovery Session
            </ButtonLink>
          </div>
        </div>

        <ul className="m-0 hidden list-none grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-4 p-0 lg:grid">
          {points.map((point) => (
            <li key={point} className="rounded-[20px] bg-white p-5.5">
              <h3 className="m-0 font-serif text-[26px] font-semibold leading-[1.15]">{point}</h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
