import Image from "next/image";
import { beforeAfter } from "@/content/before-after";

/** The two with the clearest change come first: phones show only those, so the form is not far down. */
const order = ["Physique & Nutrition", "Posture, Style & Presence", "Facial Aesthetics", "Skin, Hair & Grooming"];
const results = order.flatMap((title) => beforeAfter.filter((c) => c.title === title));

const tagClass = "absolute top-2 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none";

/** Before/after photos of clients, above the coaching form (phones) or beside it (laptops). */
export default function ClientResults({ count }: { count: 2 | 4 }) {
  return (
    <section aria-labelledby={`client-results-${count}`} className="flex flex-col gap-2.5">
      <h2 id={`client-results-${count}`} className="m-0 font-sans text-base font-semibold">
        Real people Pragy has coached
      </h2>
      <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0">
        {results.slice(0, count).map((client) => (
          <li key={client.title} className="relative flex h-[196px] flex-col justify-end overflow-hidden rounded-[22px] bg-ink p-3.5 text-white lg:h-[178px]">
            <Image src={client.image} alt={client.alt} fill sizes="(min-width: 1024px) 175px, 50vw" className="object-cover object-top" />
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />
            <span className={`${tagClass} left-2 bg-black/70`}>Before</span>
            <span className={`${tagClass} right-2 bg-peach text-ink`}>After</span>
            <h3 className="relative m-0 font-serif text-[21px] font-medium leading-[1.08]">{client.title}</h3>
          </li>
        ))}
      </ul>
      <p className="m-0 text-sm text-ink-soft">Results vary from person to person and are not guaranteed.</p>
    </section>
  );
}
