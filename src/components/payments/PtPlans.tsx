"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";
import { CheckCircleIcon } from "@/components/icons";
import PlanComparison from "@/components/payments/PlanComparison";
import PromoCodeField from "@/components/payments/PromoCodeField";
import { buttonClass, Eyebrow } from "@/components/ui";
import { prices } from "@/content/prices";
import {
  MAX_ONLINE_RUPEES,
  type PlanDuration,
  planDurations,
  type PtPlan,
  ptPlans,
  ptPlansPage,
} from "@/content/pt-plans";
import { site } from "@/content/site";
import { accountApi, formatDate } from "@/lib/account";
import { ApiError } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { checkout, formatPaise, paymentsApi, type PromoPreview } from "@/lib/payments";
import { isPtProduct, PT_PLANS_PATH, type PtOffer, type PtPlanPrice, ptApi, ptProductSlug } from "@/lib/pt";
import { useSession } from "@/lib/session";

type CurrentPlan = { name: string; endsAt: string | null } | null;

const whatsApp = (text: string) => `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;

/** The last day of the offer: it ends at midnight, so one second earlier is still that day. */
const lastDay = (endsAt: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(
    new Date(new Date(endsAt).getTime() - 1000),
  );

/**
 * The hidden plans page: 4 personal coaching plans for 3 or 6 months. The
 * backend sends the prices (the offer ends by itself) and decides them again
 * when an order is made. Buying needs a login.
 */
export default function PtPlans() {
  const session = useSession();
  const signedIn = session.status === "signed-in";
  // ?months=6 brings people back to what they chose, after logging in.
  const [duration, setDuration] = useState<PlanDuration>(useSearchParams().get("months") === "6" ? "6m" : "3m");
  const [offer, setOffer] = useState<PtOffer | null>(null);
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState<CurrentPlan>(null);

  const load = useCallback(() => {
    ptApi.plans().then(
      (o) => {
        setOffer(o);
        setFailed(false);
      },
      () => setFailed(true),
    );
  }, []);
  useEffect(load, [load]);

  // Logged in: does this user already have a plan running?
  useEffect(() => {
    if (!signedIn) return;
    accountApi.overview().then(
      (o) => {
        const plan = o.products.find((p) => p.active && isPtProduct(p.slug));
        setCurrent(plan ? { name: plan.name, endsAt: plan.endsAt } : null);
      },
      () => undefined,
    );
  }, [signedIn]);

  const durations = (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">How long</legend>
      <div className="flex rounded-full border border-field bg-white p-[5px]">
        {planDurations.map((d) => (
          <label
            key={d.id}
            className="flex min-h-[50px] flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-3.5 font-semibold has-[:checked]:bg-peach has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-rust md:px-8.5"
          >
            <input
              type="radio"
              name="plan-length"
              value={d.id}
              checked={duration === d.id}
              onChange={() => setDuration(d.id)}
              className="sr-only"
            />
            {d.label}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <section aria-labelledby="plans-title" className="px-5 pb-16 pt-10 md:px-6 md:pb-24 md:pt-16">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-14 md:gap-21">
        <div className="flex flex-col gap-7.5 md:gap-10">
          <div className="flex max-w-[700px] flex-col items-start gap-3.5">
            <Eyebrow>{ptPlansPage.eyebrow}</Eyebrow>
            <h1
              id="plans-title"
              className="m-0 font-serif text-[clamp(54px,6vw,84px)] font-medium leading-[0.98] tracking-[-0.01em]"
            >
              {ptPlansPage.title}
            </h1>
            <p className="m-0 text-[17px] text-ink-soft md:text-[19px]">{ptPlansPage.intro}</p>
          </div>

          {signedIn && current && (
            <p role="status" className="m-0 rounded-3xl border border-ink bg-white p-5 text-[15px]">
              You already have <strong>{current.name}</strong>
              {current.endsAt ? ` until ${formatDate(current.endsAt)}` : ""}. To change or extend it, message our team on{" "}
              <a
                href={`https://wa.me/${site.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4"
              >
                WhatsApp
              </a>
              .
            </p>
          )}

          <div className="flex flex-col gap-4.5 rounded-[28px] bg-sand px-5 py-5.5 md:flex-row md:items-center md:justify-between md:gap-6 md:rounded-[40px] md:py-4.5 md:pl-7.5">
            <div>
              <p className="m-0 font-serif text-[25px] font-semibold leading-[1.1] md:text-[30px]">
                {offer?.offerEndsAt ? "New Year offer: about 30% off" : "Choose 3 or 6 months"}
              </p>
              <p className="m-0 mt-1 text-[15px] text-ink-soft">
                {offer?.offerEndsAt
                  ? `Ends ${lastDay(offer.offerEndsAt)}. Normal prices after that.`
                  : "Six months costs less for each month."}
              </p>
            </div>
            {durations}
          </div>

          {failed && !offer && (
            <p role="alert" className="m-0 rounded-3xl border border-ink bg-white p-5 text-[15px]">
              The prices could not be loaded.{" "}
              <button
                type="button"
                onClick={load}
                className="min-h-11 cursor-pointer border-0 bg-transparent p-0 font-sans font-semibold text-ink underline underline-offset-4"
              >
                Try again
              </button>
            </p>
          )}

          <div className="grid gap-7.5 pt-2.5 md:grid-cols-2 md:gap-x-4 xl:grid-cols-4">
            {ptPlans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                duration={duration}
                price={offer?.plans.find((p) => p.slug === ptProductSlug(plan.id, duration)) ?? null}
                locked={Boolean(current)}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <h2 className="m-0 font-serif text-[clamp(38px,4vw,52px)] font-medium leading-[1.05]">Compare all four plans</h2>
          <PlanComparison />
        </div>

        <div className="flex flex-col gap-7">
          <h2 className="m-0 font-serif text-[clamp(38px,4vw,52px)] font-medium leading-[1.05]">What happens next</h2>
          <ol className="m-0 grid list-none gap-6 p-0 md:grid-cols-3 md:gap-8">
            {ptPlansPage.steps.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-1.5 border-t-2 border-ink pt-4">
                <h3 className="m-0 font-serif text-[26px] font-semibold leading-[1.15]">
                  {i + 1}. {s.title}
                </h3>
                <p className="m-0 text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-5.5 rounded-[28px] bg-cream px-5.5 py-7 md:flex-row md:items-center md:justify-between md:px-10 md:py-9">
          <div>
            <h2 className="m-0 font-serif text-[32px] font-medium leading-[1.1] md:text-[38px]">Not sure which plan?</h2>
            <p className="m-0 mt-2 text-ink-soft">
              Our team explains all four in plain words on a {formatINR(prices.teamCall.amount)} call.
            </p>
          </div>
          <Link href="/team-call" className={buttonClass("outline")}>
            Book the {formatINR(prices.teamCall.amount)} call
          </Link>
        </div>

        <p className="m-0 text-sm text-ink-soft">{ptPlansPage.smallPrint}</p>
      </div>
    </section>
  );
}

function PlanCard({
  plan,
  duration,
  price,
  locked,
}: {
  plan: PtPlan;
  duration: PlanDuration;
  /** null while the prices load. */
  price: PtPlanPrice | null;
  /** They already have a coaching plan. */
  locked: boolean;
}) {
  const router = useRouter();
  const session = useSession();
  const signedIn = session.status === "signed-in";
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [promo, setPromo] = useState<PromoPreview | null>(null);
  const productSlug = ptProductSlug(plan.id, duration);
  // A code checked for another length is re-checked by PromoCodeField.
  const discounted = promo && promo.product === productSlug ? promo : null;
  const { label: length, months } = planDurations.find((d) => d.id === duration)!;
  const rupees = price ? price.pricePaise / 100 : 0;
  const byTransfer = rupees > MAX_ONLINE_RUPEES;
  const hero = plan.id === "hero";
  const soft = hero ? "text-[#e9e1d8]" : "text-ink-soft";
  const button = buttonClass("join", "w-full cursor-pointer border-0 font-sans text-base disabled:cursor-not-allowed disabled:opacity-60 max-xl:px-4 xl:px-3");

  async function buy() {
    setMessage("");
    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent(`${PT_PLANS_PATH}?months=${months}`)}`);
      return;
    }
    setBusy(true);
    try {
      const outcome = await checkout(await paymentsApi.startPlanOrder(productSlug, discounted?.code), site.name);
      if (outcome.result === "paid") {
        router.push(`/payment/success?order=${encodeURIComponent(outcome.orderId)}`);
        return;
      }
      if (outcome.result === "failed") {
        router.push(`/payment/failed?product=pt&reason=${encodeURIComponent(outcome.reason)}`);
        return;
      }
      setMessage("Payment not completed. You can try again whenever you are ready.");
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : "We couldn't open the payment window. Please try again.");
    }
    setBusy(false);
  }

  return (
    <article
      aria-labelledby={`${id}-name`}
      className={`relative flex min-w-0 flex-col gap-5 rounded-[28px] border px-6 pb-6.5 pt-7.5 ${hero ? "border-ink bg-ink text-white" : "border-sand bg-white"}`}
    >
      {hero && (
        <span className="absolute -top-[15px] left-6 rounded-full bg-peach px-3.5 py-1.5 text-[13px] font-bold leading-[1.3] text-ink">
          Recommended
        </span>
      )}
      <div className="flex flex-col gap-2">
        <h2 id={`${id}-name`} className="m-0 font-serif text-[44px] font-medium leading-none">
          {plan.name}
        </h2>
        <p className={`m-0 text-[15px] leading-[1.5] xl:min-h-[45px] ${soft}`}>{plan.tagline}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="m-0 flex min-h-[27px] flex-wrap items-center gap-2">
          {price?.normalPricePaise && (
            <>
              <s className={`text-[17px] ${soft}`}>
                <span className="sr-only">Normal price </span>
                {formatPaise(price.normalPricePaise)}
              </s>
              <span className="rounded-full bg-peach px-2.5 py-1 text-[13px] font-bold leading-[1.3] text-rust-dark">
                Save {formatPaise(price.normalPricePaise - price.pricePaise)}
              </span>
            </>
          )}
        </p>
        <p className="m-0 font-serif text-[50px] font-semibold leading-none [font-variant-numeric:lining-nums] xl:text-[46px]">
          {price ? formatINR(rupees) : <span className="opacity-40">₹ …</span>}
        </p>
        <p className={`m-0 text-sm ${soft}`}>
          for {length}
          {price && ` · ${formatINR(Math.round(rupees / months))} a month`}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {price?.full && !locked ? (
          <a
            href={whatsApp(`Hi, I'd like the next free place in the ${plan.name} plan for ${length}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className={button}
          >
            Ask for the next place
          </a>
        ) : byTransfer && !locked ? (
          <a
            href={whatsApp(`Hi, I'd like the ${plan.name} plan for ${length} (${formatINR(rupees)}). How do I pay by bank transfer?`)}
            target="_blank"
            rel="noopener noreferrer"
            className={button}
          >
            Get {plan.name} · {formatINR(rupees)}
          </a>
        ) : (
          <button type="button" onClick={buy} disabled={busy || locked || !price} className={button}>
            {busy
              ? "Opening payment…"
              : `Get ${plan.name}${price ? ` · ${discounted ? formatPaise(discounted.amountPaise) : formatINR(rupees)}` : ""}`}
          </button>
        )}
        <p className={`m-0 text-center text-[13px] leading-[1.45] xl:min-h-[38px] ${soft}`}>
          {price?.full
            ? "All 5 places are taken right now."
            : byTransfer
              ? "Pay by bank transfer. We help you on WhatsApp."
              : "Pay by UPI, card or netbanking"}
        </p>
        {signedIn && !locked && price && !price.full && !byTransfer && (
          <div className={hero ? "rounded-2xl bg-white px-4 py-1 text-ink" : ""}>
            <PromoCodeField product={productSlug} applied={promo} onChange={setPromo} />
          </div>
        )}
        {message && (
          <p role="alert" className="m-0 rounded-2xl bg-cream p-3.5 text-sm text-rust-dark">
            {message}
          </p>
        )}
      </div>

      <div className={`flex flex-col gap-2.5 rounded-[18px] p-4 text-[15px] leading-[1.4] ${hero ? "bg-ink-deep" : "bg-cream"}`}>
        <dl className="m-0 flex flex-col gap-[7px]">
          {[
            ["Video calls", plan.calls.video],
            ["Voice calls", plan.calls.voice],
            ["Doubt sessions", plan.calls.doubts],
          ].map(([name, value]) => (
            <div key={name} className="flex justify-between gap-2.5">
              <dt className={soft}>{name}</dt>
              <dd className="m-0 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className={`m-0 border-t pt-2.5 font-bold ${hero ? "border-[#6a5c50]" : "border-sand"}`}>
          {plan.calls.total} {plan.calls.total === 1 ? "call" : "calls"} a month in total
        </p>
      </div>

      <div className="flex flex-col gap-3.5">
        <h3 className={`m-0 text-[15px] font-bold leading-[1.35] xl:text-sm ${hero ? "text-peach" : "text-rust"}`}>
          {plan.featuresTitle}
        </h3>
        <ul className="m-0 flex list-none flex-col gap-3 p-0 text-base leading-[1.4] xl:text-[15px]">
          {plan.features.map((f) => (
            <li key={f} className="flex gap-2.5">
              <CheckCircleIcon className="flex-none text-ink" />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
