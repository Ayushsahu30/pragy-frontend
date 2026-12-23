"use client";

import Image from "next/image";
import { useState } from "react";

/** Pragy's unlisted YouTube Short. It must stay public or unlisted there, never private. */
const VIDEO_ID = "bF3w5m9auW8";

/**
 * The coaching video. Shows our own picture first; YouTube's player (from its
 * no-cookie address) only loads after a click, so the page stays fast.
 */
export default function CoachingVideo() {
  const [playing, setPlaying] = useState(false);
  const box = "aspect-[9/16] w-full max-w-[350px] overflow-hidden rounded-[28px] border-0 bg-ink-deep";

  if (playing) {
    return (
      <iframe
        ref={(frame) => frame?.focus()}
        src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&playsinline=1&rel=0`}
        title="How personal coaching works, by Pragy"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        className={`${box} block`}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label="Play video: How personal coaching works"
      className={`${box} group relative cursor-pointer p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-peach`}
    >
      <Image src="/images/coaching-video-cover.jpg" alt="" fill sizes="350px" className="object-cover" />
      <span className="absolute bottom-[14%] left-1/2 flex h-18 w-18 -translate-x-1/2 items-center justify-center rounded-full bg-peach text-ink transition-transform group-hover:scale-105">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </button>
  );
}
