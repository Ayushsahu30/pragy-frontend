import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export type ButtonVariant = "dark" | "outline" | "peach" | "rust" | "light" | "outlineLight";

const buttonVariants: Record<ButtonVariant, string> = {
  dark: "bg-ink text-white hover:bg-ink-deep",
  outline: "border border-ink text-ink hover:bg-cream",
  peach: "bg-peach text-ink hover:bg-[#ffd9ae]",
  rust: "bg-rust text-white hover:bg-rust-dark",
  light: "bg-cream text-ink hover:bg-white",
  outlineLight: "border border-mist text-white hover:bg-ink-deep",
};

/** Class names for a pill button, for use on <a>, <Link> and <button>. */
export function buttonClass(variant: ButtonVariant = "dark", extra = ""): string {
  return [
    "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full px-7",
    "text-[15px] font-semibold no-underline transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust",
    buttonVariants[variant],
    extra,
  ].join(" ");
}

export function ButtonLink({
  href,
  variant = "dark",
  className = "",
  external = false,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  external?: boolean;
  children: ReactNode;
}) {
  const classes = buttonClass(variant, className);
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

/** Small uppercase label above a heading. */
export function Eyebrow({ children, className = "text-rust" }: { children: ReactNode; className?: string }) {
  return <span className={`text-xs font-semibold uppercase tracking-[0.22em] ${className}`}>{children}</span>;
}

/**
 * The big italic title that opens a home page section ("Meet Pragy"), with the
 * section's heading as a smaller line under it, so each section is easy to spot
 * on phones. `large` is for the very first one, at the top of the page.
 */
export function SectionLabel({
  children,
  className = "text-rust",
  large = false,
}: {
  children: ReactNode;
  className?: string;
  large?: boolean;
}) {
  const size = large ? "text-[clamp(52px,6.6vw,96px)]" : "text-[clamp(44px,5.5vw,72px)]";
  return (
    <span className={`font-serif font-semibold italic leading-[1.02] tracking-[-0.01em] ${size} ${className}`}>
      {children}
    </span>
  );
}

/** Shared look for section headings (h2). */
export const sectionTitleClass =
  "m-0 font-serif text-[clamp(26px,2.8vw,34px)] font-medium leading-[1.2]";

/** Full-width section with the standard side padding and centred content. */
export function Section({
  id,
  label,
  className = "",
  innerClassName = "",
  children,
}: {
  id?: string;
  label: string;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-label={label} className={`scroll-mt-28 px-6 py-24 md:py-26 ${className}`}>
      <div className={`mx-auto max-w-[1200px] ${innerClassName}`}>{children}</div>
    </section>
  );
}

/**
 * Grey box shown where a photo will go. Replace with <Image> once the
 * client sends the photos.
 */
export function PhotoPlaceholder({
  label,
  className = "",
  dark = false,
}: {
  label: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={`Photo coming soon: ${label}`}
      className={`flex items-center justify-center p-4 text-center text-[11px] font-semibold uppercase tracking-[0.18em] ${
        dark ? "bg-ink-deep text-mist" : "bg-sand text-ink-soft"
      } ${className}`}
    >
      [{label}]
    </div>
  );
}

/**
 * Real photo in a rounded box. The box's size comes from `className`; the
 * image covers it, and `position` chooses which part stays visible.
 * Next.js serves a resized WebP version for each screen size.
 */
export function Photo({
  src,
  alt,
  sizes,
  className = "",
  position = "50% 50%",
  label,
  labelTone = "dark",
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  position?: string;
  /** Optional small tag in the top-left corner, e.g. "Before". */
  label?: string;
  labelTone?: "dark" | "peach";
}) {
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: position }} />
      {label && (
        <span
          className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] sm:text-[11px] ${
            labelTone === "peach" ? "bg-peach text-ink" : "bg-black/55 text-white"
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
