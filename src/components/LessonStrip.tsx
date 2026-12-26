"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { lessons } from "@/content/community";

const arrowClass =
  "grid h-13 w-13 flex-none cursor-pointer place-items-center rounded-full border border-ink bg-transparent text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust";

/** All the lesson covers in two rows that scroll sideways: four at a time on phones, eight on laptops. */
export default function LessonStrip() {
  const list = useRef<HTMLUListElement>(null);

  /** Moves by as many whole columns as fit on the screen, so no cover is skipped. */
  function move(direction: 1 | -1) {
    const ul = list.current;
    if (!ul) return;
    const [first, , nextColumn] = Array.from(ul.children) as HTMLElement[];
    const column = nextColumn.offsetLeft - first.offsetLeft;
    const gap = column - first.offsetWidth;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ul.scrollBy({
      left: direction * column * Math.max(1, Math.floor((ul.clientWidth + gap) / column)),
      behavior: smooth ? "smooth" : "auto",
    });
  }

  return (
    <div className="flex flex-col gap-4.5 lg:gap-6.5">
      <ul
        ref={list}
        aria-label="All the lessons"
        tabIndex={0}
        className="-mx-6 my-0 grid list-none auto-cols-[43%] grid-flow-col grid-rows-2 snap-x snap-mandatory scroll-px-6 gap-2.5 overflow-x-auto px-6 py-0 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-rust sm:auto-cols-[30%] lg:mx-0 lg:auto-cols-[calc((100%-48px)/4)] lg:scroll-px-0 lg:gap-4 lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {lessons.map((lesson) => (
          <li key={lesson.image} className="snap-start overflow-hidden rounded-xl lg:rounded-2xl">
            <Image
              src={`/images/lessons/${lesson.image}.jpg`}
              alt={`Lesson: ${lesson.title}`}
              width={960}
              height={540}
              sizes="(min-width: 1024px) 288px, 43vw"
              className="block h-auto w-full"
            />
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3.5 lg:justify-center">
        <span className="text-base text-ink-soft lg:hidden">Swipe to see all the lessons</span>
        <div className="flex gap-2.5 lg:gap-3.5">
          <button type="button" aria-label="Previous lessons" onClick={() => move(-1)} className={arrowClass}>
            <ArrowRightIcon className="rotate-180" />
          </button>
          <button type="button" aria-label="Next lessons" onClick={() => move(1)} className={arrowClass}>
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
