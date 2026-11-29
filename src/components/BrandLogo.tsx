"use client";

import { useId } from "react";

/**
 * The Acenshun logo ("Ribbon A" from the design canvas): a folded-ribbon A
 * and the name in thin, widely spaced capitals.
 * - "silver" on the dark brown parts (footer, side menus, login panel);
 * - "brown" on cream and white (site header, receipts).
 * The website colours stay the same; only the logo changes.
 */

type Tone = "silver" | "brown";

const tones: Record<Tone, { a: string; b: string; c: string; fold: string; word: string }> = {
  silver: { a: "#FBF9F4", b: "#D9D3C8", c: "#A8A196", fold: "#6F6A62", word: "#EDE9E1" },
  brown: { a: "#6A5B4E", b: "#483C32", c: "#332A23", fold: "#1F1915", word: "#483C32" },
};

/** The A symbol alone (also the browser tab icon). */
export function BrandMark({ tone, height = 32, className = "" }: { tone: Tone; height?: number; className?: string }) {
  const t = tones[tone];
  // Each logo needs its own gradient ids: a hidden copy (e.g. the phone-only
  // symbol) would otherwise hide the colours of every other copy.
  const id = useId().replace(/:/g, "");
  const g1 = `acn-${id}-1`;
  const g2 = `acn-${id}-2`;
  return (
    <svg
      aria-hidden="true"
      width={Math.round((height * 200) / 140)}
      height={height}
      viewBox="0 0 200 140"
      className={`block flex-none ${className}`}
    >
      <defs>
        <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.a} />
          <stop offset="0.55" stopColor={t.b} />
          <stop offset="1" stopColor={t.c} />
        </linearGradient>
        <linearGradient id={g2} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.a} />
          <stop offset="0.6" stopColor={t.b} />
          <stop offset="1" stopColor={t.c} />
        </linearGradient>
      </defs>
      <path d="M90 8h20C88 52 52 104 6 134 44 100 70 58 90 8z" fill={`url(#${g1})`} />
      <path d="M110 8c10 56 40 100 86 126-40-12-74-52-92-104z" fill={`url(#${g2})`} />
      <path d="M104 30 110 8c1.6 9 3.6 17.5 6.2 25.5z" fill={t.fold} opacity="0.55" />
      <path d="M100 134c-2-22-20-36-52-34l-4 6c26 0 44 9 56 28z" fill={`url(#${g1})`} />
      <path d="M100 134c2-22 20-36 52-34l4 6c-26 0-44 9-56 28z" fill={`url(#${g2})`} />
    </svg>
  );
}

/** The full logo: symbol, a thin divider and the name. `height` is the symbol's height in px. */
export default function BrandLogo({ tone, height = 32, className = "" }: { tone: Tone; height?: number; className?: string }) {
  const t = tones[tone];
  const font = height * 0.66; // font size of the name
  const capHeight = font * 0.7; // height of the capital letters
  return (
    <span role="img" aria-label="Acenshun" className={`inline-flex items-center ${className}`} style={{ gap: height * 0.34 }}>
      <BrandMark tone={tone} height={height} />
      <span aria-hidden="true" className="block w-px" style={{ height: height * 0.8, background: t.word, opacity: 0.35 }} />
      <span aria-hidden="true" className="inline-flex items-center" style={{ gap: font * 0.42 }}>
        {/* The A without a crossbar, as tall as the other capitals. */}
        <svg width={(capHeight * 39) / 36} height={capHeight} viewBox="0 0 39 36" className="block">
          <path d="M2 35 19.5 1 37 35" fill="none" stroke={t.word} strokeWidth="2.6" strokeLinecap="square" />
        </svg>
        <span
          className="font-sans font-light"
          style={{
            fontSize: font,
            lineHeight: 1,
            letterSpacing: "0.42em",
            marginRight: "-0.42em",
            color: t.word,
          }}
        >
          CENSHUN
        </span>
      </span>
    </span>
  );
}
