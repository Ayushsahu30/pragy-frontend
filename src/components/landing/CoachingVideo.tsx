"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** Pragy's unlisted YouTube Short. It must stay public or unlisted there, never private. */
const VIDEO_ID = "bF3w5m9auW8";

/**
 * The coaching video. First a silent 4-second clip of it plays in a loop, over
 * our own picture (the clip's first frame). A click opens the full video with
 * sound: YouTube's player (from its no-cookie address) only loads then, so the
 * page stays fast.
 */
export default function CoachingVideo() {
  const [playing, setPlaying] = useState(false);
  const [previewOn, setPreviewOn] = useState(false);
  const preview = useRef<HTMLVideoElement>(null);
  const box = "aspect-[9/16] w-full max-w-[350px] overflow-hidden rounded-[28px] border-0 bg-ink-deep";

  // The clip only loads and plays while it is on screen. People who ask their
  // device for less motion, and browsers that refuse to play it, see the picture.
  useEffect(() => {
    const clip = preview.current;
    if (!clip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clip.muted = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) clip.play().catch(() => {});
      else clip.pause();
    });
    observer.observe(clip);
    return () => observer.disconnect();
  }, []);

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
      <video
        ref={preview}
        src="/videos/coaching-preview.mp4"
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setPreviewOn(true)}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${previewOn ? "" : "opacity-0"}`}
      />
      {/* Exact center of the box, see-through so he stays visible. */}
      <span className="absolute left-1/2 top-1/2 flex h-18 w-18 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-peach/60 text-ink backdrop-blur-[2px] transition group-hover:scale-105 group-hover:bg-peach/80">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </button>
  );
}
