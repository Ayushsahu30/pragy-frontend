"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { linkClass } from "@/components/apply/fields";
import OutboundButton from "@/components/tracking/OutboundButton";
import { buttonClass } from "@/components/ui";
import { prices } from "@/content/prices";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";
import { formatINR } from "@/lib/format";
import type { PtApplication } from "@/lib/pt";

/** WhatsApp with the application already written. */
function WhatsAppButton({ application: a, variant, children }: { application: PtApplication; variant: "dark" | "outline"; children: string }) {
  const message =
    `Hi, I am ${a.name}, age ${a.age}, height ${a.heightCm} cm, weight ${a.weightKg} kg. ` +
    `My email is ${a.email}. I want to improve: ${a.improve.join(", ")}. I would like to apply for personal coaching.`;
  return (
    <a
      href={`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", { context: "coaching" })}
      className={buttonClass(variant, "min-h-14 w-full text-[17px]")}
    >
      {children}
    </a>
  );
}

/** Takes the focus when it appears, so screen readers read the result. */
function ResultTitle({ children }: { children: ReactNode }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  return (
    <h1
      ref={title}
      tabIndex={-1}
      className="m-0 font-serif text-[40px] font-medium leading-[1.05] tracking-[-0.01em] outline-none text-balance lg:text-[56px]"
    >
      {children}
    </h1>
  );
}

/** `saved` is false when the application did not reach us: then the WhatsApp message is the only way we get it. */
export function ApplicationSent({ application, saved }: { application: PtApplication; saved: boolean }) {
  return (
    <div className="mx-auto flex max-w-[620px] flex-col gap-6 px-6 pb-16 pt-9 lg:pb-28 lg:pt-20">
      <svg viewBox="0 0 72 72" aria-hidden="true" className="h-18 w-18">
        <circle cx="36" cy="36" r="36" className="fill-peach" />
        <path d="M22 37l10 10 19-21" fill="none" className="stroke-ink" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <ResultTitle>{saved ? "We have your application." : "One last step."}</ResultTitle>
      <p className="m-0 text-[17px] text-ink-soft lg:text-[19px]">
        {saved
          ? "Send us the WhatsApp message now. It’s already written for you, and it helps our team reply faster."
          : "Send us this WhatsApp message, so our team gets your application. It’s already written for you."}
      </p>
      <WhatsAppButton application={application} variant="dark">
        Continue on WhatsApp
      </WhatsAppButton>
      <Link href="/" className={`${linkClass} text-ink`}>
        Back to the website
      </Link>
    </div>
  );
}

const included = [
  "The full video course, step by step",
  "Skin, hair, face, body, posture and style",
  "Ask your questions in the community",
];

/** Shown when coaching doesn't fit their budget. */
export function StartWithCourse({ application, saved }: { application: PtApplication; saved: boolean }) {
  const { usd, amount } = prices.videoCourse;
  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-6 px-6 pb-16 pt-9 lg:pb-28 lg:pt-20">
      <ResultTitle>
        Start with our <em>video course.</em>
      </ResultTitle>
      <p className="m-0 text-[17px] text-ink-soft lg:text-[19px]">
        Our personal coaching works best with a budget of about ₹10,000 a month. If that’s too much right now, that’s okay. Our video course
        shows you what to do, step by step, and you can start today.
      </p>

      <div className="grid items-center gap-5 rounded-[26px] bg-ink px-5.5 pb-4 pt-6 text-white md:grid-cols-2 md:gap-x-11 md:rounded-[30px] md:px-11 md:pb-7 md:pt-10">
        <Image
          src="/images/course-lesson-jawline.jpg"
          alt="A lesson from the video course: Complete jawline guide"
          width={960}
          height={540}
          sizes="(min-width: 768px) 390px, 90vw"
          className="h-auto w-full rounded-[14px] border border-[#6b5c50]"
        />
        <div className="flex flex-col gap-4 md:row-span-2">
          <h2 className="m-0 font-serif text-[29px] font-medium leading-[1.08] md:text-[34px]">Video course and community</h2>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {included.map((text) => (
              <li key={text} className="flex gap-2.5 text-base leading-snug">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[22px] w-[22px] flex-none">
                  <circle cx="12" cy="12" r="12" className="fill-peach" />
                  <path d="M7 12.4l3.3 3.3L17 9" fill="none" className="stroke-ink" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {text}
              </li>
            ))}
          </ul>
          <CoursePrice usd={usd} amount={amount} className="md:hidden" />
          <OutboundButton href={site.skoolUrl} target="skool" variant="peach" className="min-h-14 w-full text-[17px]">
            Join on Skool
          </OutboundButton>
          <Link href="/video-course" className={`${linkClass} text-white`}>
            See what’s inside
          </Link>
        </div>
        <CoursePrice usd={usd} amount={amount} className="max-md:hidden" />
      </div>

      <p className="m-0 text-base text-ink-soft">
        {saved ? "We’ve saved your details, so you can still talk to us about coaching any time." : "You can still talk to us about coaching any time."}
      </p>
      <WhatsAppButton application={application} variant="outline">
        Message us on WhatsApp
      </WhatsAppButton>
    </div>
  );
}

function CoursePrice({ usd, amount, className }: { usd: number; amount: number; className: string }) {
  return (
    <p className={`m-0 flex items-center gap-3 ${className}`}>
      <span className="font-serif text-[56px] font-medium leading-[0.9] lining-nums">${usd}</span>
      <span className="text-[15px] leading-snug text-mist">
        a month
        <br />
        about {formatINR(amount)}, paid on Skool
      </span>
    </p>
  );
}
