import Image from "next/image";
import type { ReactNode } from "react";
import { CheckCircleIcon, ChevronDownIcon, PlusIcon } from "@/components/icons";
import OutboundButton from "@/components/tracking/OutboundButton";
import { ButtonLink, buttonClass } from "@/components/ui";
import { beforeAfter } from "@/content/before-after";
import { moreLessons, topLessons, type Lesson } from "@/content/community";
import { communityFaqs } from "@/content/faqs";
import { prices, skoolPriceUsd } from "@/content/prices";
import { site } from "@/content/site";
import { formatINR } from "@/lib/format";

const h2Class = "m-0 text-balance font-serif text-[36px] font-medium leading-[1.06] tracking-[-0.01em] lg:text-[54px]";
const textClass = "m-0 max-w-[560px] text-[17px] leading-[1.55] lg:text-[19px]";

/** Short titles for the before/after cards of this page, in the order of content/before-after.ts. */
const resultTitles = ["Body", "Face", "Hair and skin", "Style"];

const included = [
  "Pragy replies to your questions himself",
  "If your question needs more, he makes a video on it",
  "40+ lessons on skin, hair, face, body, posture, style and more",
  "A skincare routine and a workout routine to follow",
  "New posts and videos added regularly",
];

const steps = [
  { title: "Join the community", text: "Tap the button and make your Skool account." },
  { title: "Start with Module 0", text: "Start when you want and work at your own pace. There is no rush." },
  { title: "Ask anything", text: "Post any question. Pragy replies himself, sometimes with a full video." },
];

/** Every join button on this page. Orange is used only for these, so it always means "join". */
function JoinButton({ className = "" }: { className?: string }) {
  return (
    <OutboundButton href={site.skoolUrl} target="skool" variant="join" className={`text-[17px] ${className}`}>
      Join the Community
    </OutboundButton>
  );
}

function Band({ id, label, className = "", children }: { id?: string; label: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={label} className={`scroll-mt-20 px-6 py-16 lg:py-26 ${className}`}>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-7 lg:gap-11">{children}</div>
    </section>
  );
}

function LessonCover({ lesson, sizes }: { lesson: Lesson; sizes: string }) {
  return (
    <Image
      src={`/images/lessons/${lesson.image}.jpg`}
      alt={`Lesson: ${lesson.title}`}
      width={960}
      height={540}
      sizes={sizes}
      className="block h-auto w-full"
    />
  );
}

/** The Skool community page (/video-course). Its one job: get people to join on Skool. */
export default function CommunityPage() {
  return (
    <>
      <Hero />

      <Band id="inside" label="What’s inside" className="bg-cream">
        <h2 className={h2Class}>Everything you need, in one place.</h2>
        <p className={`${textClass} text-ink-soft`}>40+ lessons inside the community, from skincare to style.</p>
        {/* Phones: a strip to swipe. Laptops: two rows of four. */}
        <ul
          aria-label="Some of the lessons"
          tabIndex={0}
          className="-mx-6 my-0 flex list-none snap-x scroll-px-6 gap-3 overflow-x-auto px-6 pb-1.5 pt-0 focus-visible:outline-2 focus-visible:outline-rust lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:p-0"
        >
          {topLessons.map((lesson) => (
            <li key={lesson.image} className="flex-[0_0_268px] snap-start overflow-hidden rounded-2xl lg:flex-auto">
              <LessonCover lesson={lesson} sizes="288px" />
            </li>
          ))}
        </ul>
        <details className="group text-center">
          <summary
            className={buttonClass(
              "outline",
              "w-full cursor-pointer list-none text-[17px] lg:w-auto [&::-webkit-details-marker]:hidden",
            )}
          >
            <span className="group-open:hidden">See all modules</span>
            <span className="hidden group-open:inline">Show fewer</span>
            <ChevronDownIcon className="flex-none transition-transform group-open:rotate-180" />
          </summary>
          <ul aria-label="More lessons" className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 pt-4 lg:grid-cols-4 lg:gap-4 lg:pt-6">
            {moreLessons.map((lesson) => (
              <li key={lesson.image} className="overflow-hidden rounded-xl lg:rounded-2xl">
                <LessonCover lesson={lesson} sizes="(min-width: 1024px) 288px, 50vw" />
              </li>
            ))}
          </ul>
        </details>
        <Offer />
      </Band>

      <Band label="How it works">
        <h2 className={h2Class}>How it works</h2>
        <ol className="m-0 grid list-none gap-6 p-0 lg:grid-cols-3 lg:gap-10">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4.5 lg:flex-col">
              <span aria-hidden="true" className="grid h-14 w-14 flex-none place-items-center rounded-full bg-peach text-[21px] font-semibold">
                {i + 1}
              </span>
              <div>
                <h3 className="m-0 mb-1.5 font-serif text-[26px] font-medium leading-[1.1] lg:text-[32px]">{step.title}</h3>
                <p className={`${textClass} text-ink-soft`}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Band>

      <MeetPragy />
      <Questions />
      <JoinBar />
    </>
  );
}

function Hero() {
  return (
    <section aria-labelledby="community-title" className="px-6 pb-16 pt-14 lg:pb-26 lg:pt-22">
      {/* Phones: text, photos, numbers. Laptops: text and numbers on the left, photos on the right. */}
      <div className="mx-auto grid max-w-[1200px] gap-7 lg:grid-cols-[1.1fr_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-18 lg:gap-y-6.5">
        <div className="flex flex-col gap-7 lg:row-start-2 lg:gap-6.5">
          <h1
            id="community-title"
            className="m-0 text-balance font-serif text-[clamp(40px,11.8vw,46px)] font-medium leading-[1.02] tracking-[-0.015em] lg:text-[clamp(60px,5.2vw,74px)]"
          >
            Become the <span className="whitespace-nowrap">best-looking</span> version of <em>yourself.</em>
          </h1>
          <p className="m-0 max-w-[560px] text-lg leading-[1.55] text-ink-soft lg:text-[21px]">
            Join the {site.name} community. Learn how to improve your skin, hair, face, body, style and more.{" "}
            {site.trainerName} answers your questions himself.
          </p>
          <div className="flex flex-col gap-1.5 lg:flex-row lg:gap-6.5">
            <JoinButton />
            <a
              href="#inside"
              className="inline-flex min-h-12 items-center justify-center rounded text-base font-semibold text-ink underline underline-offset-[5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
            >
              See what’s inside
            </a>
          </div>
        </div>

        <div id="results" className="flex scroll-mt-24 flex-col gap-3.5 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:self-center">
          <ul aria-label="Before and after photos" className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 lg:gap-3.5">
            {beforeAfter.map((client, i) => (
              <li key={client.title} className="relative overflow-hidden rounded-[22px] bg-ink text-white">
                <div className="relative h-[190px] lg:h-[232px]">
                  <Image
                    src={client.image}
                    alt={client.alt}
                    fill
                    sizes="(min-width: 1024px) 270px, 50vw"
                    className="object-cover object-[50%_12%]"
                  />
                </div>
                <span className="absolute left-2.5 top-2.5 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold">Before</span>
                <span className="absolute right-2.5 top-2.5 rounded-full bg-peach px-2.5 py-1 text-xs font-semibold text-ink">After</span>
                <p className="m-0 px-3.5 pb-3 pt-2.5 font-serif text-xl font-medium leading-[1.1] lg:text-2xl">{resultTitles[i]}</p>
              </li>
            ))}
          </ul>
          <p className="m-0 text-sm text-ink-soft">{site.trainerName}’s coaching clients.</p>
        </div>

        <dl className="m-0 flex gap-7 lg:row-start-3 lg:gap-11">
          {[
            { value: site.stats.followers, label: "Instagram followers" },
            { value: site.stats.clientsCoached, label: "people coached" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-1">
              <dt className="text-sm text-ink-soft">{stat.label}</dt>
              <dd className="m-0 font-serif text-[34px] font-medium leading-none lg:text-[42px]">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** The dark card with what they get, the price and the join button. */
function Offer() {
  return (
    <div className="flex flex-col gap-6.5 rounded-[28px] bg-ink px-6 py-7.5 text-white lg:flex-row lg:items-center lg:justify-between lg:gap-15 lg:px-14 lg:py-13">
      <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
        {included.map((item) => (
          <li key={item} className="flex gap-3 text-[17px] leading-[1.4]">
            <CheckCircleIcon className="mt-0.5 flex-none text-ink" />
            {item}
          </li>
        ))}
      </ul>
      <div className="flex flex-none flex-col gap-5 lg:w-[340px]">
        <p className="m-0 flex items-baseline gap-2.5">
          <span className="font-serif text-[72px] font-medium leading-[0.9] lg:text-[92px]">${skoolPriceUsd}</span>
          <span className="text-[17px] text-mist">
            a month <br />
            (about {formatINR(prices.videoCourse.amount)})
          </span>
        </p>
        <JoinButton />
      </div>
    </div>
  );
}

function MeetPragy() {
  const photos = [
    { src: "/images/pragy-then.jpg", alt: "Pragy before his transformation", label: "Then", tag: "bg-black/70 text-white" },
    { src: "/images/pragy-now.jpg", alt: "Pragy today", label: "Now", tag: "bg-peach text-ink" },
  ];
  return (
    <Band id="pragy" label="Meet Pragy" className="bg-ink text-white">
      <div className="grid items-center gap-7 lg:grid-cols-[1.1fr_1fr] lg:gap-18">
        <div className="flex flex-col gap-7 lg:gap-6.5">
          <h2 className={h2Class}>
            I started by working on <em>myself.</em>
          </h2>
          <p className={`${textClass} text-mist`}>
            I’m {site.fullName}, the founder of {site.name}. This was never just a fat-to-fit journey. I worked on
            everything: skin texture and contrast, facial structure, facial growth, more masculine features, hair,
            physique and style. Now I share all of it in the community.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {photos.map((photo) => (
              <div key={photo.src} className="relative h-[170px] overflow-hidden rounded-[22px] lg:h-[250px]">
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 290px, 50vw" className="object-cover object-[50%_20%]" />
                <span className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-xs font-semibold ${photo.tag}`}>{photo.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative h-[420px] overflow-hidden rounded-b-[28px] rounded-t-[200px] lg:h-[600px]">
          <Image
            src="/images/meet-pragy-post-2.jpg"
            alt="Pragy at the gym in a black tank top"
            fill
            sizes="(min-width: 1024px) 540px, 100vw"
            className="object-cover object-[50%_14%]"
          />
        </div>
      </div>
      <JoinButton className="lg:self-center" />
    </Band>
  );
}

function Questions() {
  return (
    <Band id="faq" label="Questions people ask first" className="bg-cream">
      <div className="grid gap-7 lg:grid-cols-[0.8fr_1.3fr] lg:gap-18">
        <h2 className={h2Class}>Questions people ask first</h2>
        <div>
          {communityFaqs.map((item, i) => (
            <details key={item.q} open={i === 0} className="group border-t border-sand">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust [&::-webkit-details-marker]:hidden">
                <h3 className="m-0 font-serif text-[23px] font-medium leading-[1.2] lg:text-[27px]">{item.q}</h3>
                <PlusIcon className="flex-none text-rust transition-transform group-open:rotate-45" />
              </summary>
              <p className="m-0 pb-5.5 text-[17px] leading-[1.55] text-ink-soft">{item.a}</p>
            </details>
          ))}
        </div>
      </div>

      <div
        id="coaching"
        className="flex scroll-mt-28 flex-col gap-5 rounded-[28px] border border-sand bg-white px-6 py-6.5 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-11 lg:py-9"
      >
        <div>
          <h3 className="m-0 mb-1.5 text-balance font-serif text-[28px] font-medium leading-[1.1] lg:text-[34px]">
            Want a plan built only for you?
          </h3>
          <p className={`${textClass} text-ink-soft`}>Work one on one with Pragy and his team.</p>
        </div>
        <ButtonLink href="/apply" variant="outline" className="flex-none text-center text-[17px] max-sm:px-4">
          Apply for Personal Coaching
        </ButtonLink>
      </div>
    </Band>
  );
}

/** Phones and tablets: the price and the join button, always at the bottom of the screen (space for it: globals.css). */
function JoinBar() {
  return (
    <div
      id="join-bar"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-sand bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 lg:hidden"
    >
      <span className="font-serif text-[27px] font-medium leading-none">
        ${skoolPriceUsd}
        <span className="font-sans text-[15px] font-normal text-ink-soft"> /month</span>
      </span>
      <OutboundButton href={site.skoolUrl} target="skool" variant="join" className="whitespace-nowrap max-sm:px-4">
        Join the Community
      </OutboundButton>
    </div>
  );
}
