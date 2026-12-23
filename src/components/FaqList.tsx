import { PlusIcon } from "@/components/icons";
import type { Question } from "@/content/faqs";

/** Questions that open on a click, at the bottom of a product page. Same look as the home page FAQ. */
export default function FaqList({ questions }: { questions: Question[] }) {
  return (
    <div className="mx-auto mt-16 flex max-w-[1200px] flex-col gap-6">
      <h2 className="m-0 font-serif text-[clamp(26px,2.8vw,34px)] font-medium leading-[1.2]">
        Common <em>questions.</em>
      </h2>
      <div className="flex flex-col border-b border-sand">
        {questions.map((item, index) => (
          <details key={item.q} className={`group border-t ${index === 0 ? "border-ink" : "border-sand"}`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust [&::-webkit-details-marker]:hidden">
              <h3 className="m-0 font-serif text-[24px] font-medium leading-[1.2] sm:text-[26px]">{item.q}</h3>
              <PlusIcon className="flex-none transition-transform group-open:rotate-45" />
            </summary>
            <p className="m-0 max-w-[760px] pb-6 text-[15px] text-ink-soft">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
