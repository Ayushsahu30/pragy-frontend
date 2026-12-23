import type { ReactNode } from "react";
import FaqList from "@/components/FaqList";
import { CheckCircleIcon } from "@/components/icons";
import PriceTag from "@/components/PriceTag";
import OutboundButton from "@/components/tracking/OutboundButton";
import TrackEvent from "@/components/tracking/TrackEvent";
import { ButtonLink, Eyebrow } from "@/components/ui";
import type { Product } from "@/content/products";

/**
 * Shared layout for every product sales page. `buyBox` replaces the standard
 * price box, for products bought on the site (e.g. the webinar).
 */
export default function ProductPage({ product, buyBox }: { product: Product; buyBox?: ReactNode }) {
  return (
    <section aria-labelledby="product-title" className="px-6 pb-20 pt-12 md:pb-26 md:pt-18">
      <TrackEvent name="view_item" params={{ item_name: product.title }} />
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-x-16 gap-y-10">
        <div className="flex min-w-0 flex-[1.3_1_380px] flex-col items-start gap-6">
          <Eyebrow>{product.eyebrow}</Eyebrow>
          <h1
            id="product-title"
            className="m-0 font-serif text-[clamp(48px,6vw,84px)] font-medium leading-none tracking-[-0.01em]"
          >
            {product.title}
          </h1>
          <p className="m-0 max-w-[600px] text-[19px] text-ink-soft">{product.intro}</p>

          <div className="mt-4 flex w-full flex-col gap-4 border-t border-sand pt-6">
            <h2 className="m-0 text-xs font-semibold uppercase tracking-[0.22em] text-ink-soft">{product.includesTitle}</h2>
            <ul className="m-0 flex list-none flex-col gap-3.5 p-0 text-base leading-[1.4]">
              {product.includes.map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircleIcon className="flex-none text-ink" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {product.topics && (
            <div className="flex w-full flex-col gap-4 border-t border-sand pt-6">
              <h2 className="m-0 text-xs font-semibold uppercase tracking-[0.22em] text-ink-soft">What it covers</h2>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {product.topics.map((topic) => (
                  <li key={topic} className="rounded-full border border-line bg-cream px-4 py-2 text-[15px] font-semibold text-ink">
                    {topic}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside
          aria-label="Price"
          className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 rounded-[28px] border border-ink bg-white p-7 sm:p-9 lg:sticky lg:top-32"
        >
          {buyBox ?? (
          <>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">{product.priceLabel}</span>
          <PriceTag price={product.price} />
          {product.price.gst === "included" && <span className="text-sm text-ink-soft">Includes GST.</span>}
          <hr className="m-0 border-0 border-t border-line" />
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[15px] text-ink-soft">
            {product.priceNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          {product.cta.track ? (
            <OutboundButton href={product.cta.href} target={product.cta.track} className="mt-2 self-stretch">
              {product.cta.label}
            </OutboundButton>
          ) : (
            <ButtonLink href={product.cta.href} external={product.cta.external} className="mt-2 self-stretch">
              {product.cta.label}
            </ButtonLink>
          )}
          {product.ctaNote && <span className="text-center text-sm text-ink-soft">{product.ctaNote}</span>}
          </>
          )}
        </aside>
      </div>

      {product.faqs && <FaqList questions={product.faqs} />}
    </section>
  );
}
