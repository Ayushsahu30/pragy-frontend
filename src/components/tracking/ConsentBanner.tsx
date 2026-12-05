"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  closeCookieSettings,
  consentPanel,
  openCookieSettings,
  saveConsent,
  subscribeConsent,
  trackingAllowed,
} from "@/lib/analytics";

const button =
  "inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust sm:flex-none";

/**
 * The cookie banner: one short line and two equal buttons (saying no is as
 * easy as saying yes). Shown on the first visit from Europe (see
 * lib/region.ts), and to anyone who opens "Cookie settings" in the footer.
 * The details are in the Privacy policy.
 */
export default function ConsentBanner() {
  const panel = useSyncExternalStore(subscribeConsent, consentPanel, () => null);
  if (!panel) return null;
  const settings = panel === "settings";

  return (
    <div
      role="dialog"
      aria-label={settings ? "Cookie settings" : "Cookies"}
      aria-describedby="consent-text"
      className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 sm:px-6 sm:pb-5"
    >
      <div className="mx-auto flex max-w-[880px] flex-col gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-[0_8px_30px_rgba(72,60,50,0.16)] sm:flex-row sm:items-center sm:gap-5 sm:px-5">
        <p id="consent-text" className="m-0 flex-1 text-sm text-ink-soft">
          {settings
            ? `Analytics and ad cookies are ${trackingAllowed() ? "on" : "off"}.`
            : "We use cookies to improve the site and measure our ads."}{" "}
          <Link href="/privacy#cookies" className="font-semibold whitespace-nowrap text-rust">
            Privacy policy
          </Link>
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => saveConsent("granted")} className={`${button} bg-ink text-white hover:bg-ink-deep`}>
            Accept
          </button>
          <button
            type="button"
            onClick={() => saveConsent("denied")}
            className={`${button} border border-ink text-ink hover:bg-cream`}
          >
            Only necessary
          </button>
          {settings && (
            <button type="button" onClick={closeCookieSettings} aria-label="Close" className={`${button} flex-none px-3 text-ink-soft hover:text-ink`}>
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** "Cookie settings" link for the footer and the privacy policy. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Cookie settings
    </button>
  );
}
