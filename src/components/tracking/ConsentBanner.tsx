"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { buttonClass } from "@/components/ui";
import {
  closeCookieSettings,
  consentPanel,
  openCookieSettings,
  saveConsent,
  subscribeConsent,
  trackingAllowed,
} from "@/lib/analytics";

/**
 * The cookie banner. Shown on the first visit from Europe (see lib/region.ts),
 * and to anyone who opens "Cookie settings" in the footer. Both buttons are
 * equal: saying no is as easy as saying yes.
 */
export default function ConsentBanner() {
  const panel = useSyncExternalStore(subscribeConsent, consentPanel, () => null);
  if (!panel) return null;
  const allowed = panel === "settings" && trackingAllowed();

  return (
    <div
      role="dialog"
      aria-labelledby="consent-title"
      aria-describedby="consent-text"
      className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4 sm:px-6 sm:pb-6"
    >
      <div className="mx-auto flex max-w-[760px] flex-col gap-4 rounded-3xl border border-line bg-white p-5 shadow-[0_12px_40px_rgba(72,60,50,0.18)] sm:p-6">
        <div className="flex flex-col gap-1.5">
          <h2 id="consent-title" className="m-0 font-serif text-[26px] font-semibold leading-tight">
            {panel === "settings" ? "Cookie settings" : "Cookies on Acenshun"}
          </h2>
          <p id="consent-text" className="m-0 text-[15px] text-ink-soft">
            We use cookies that keep you logged in and make payments work. With your OK, we also use Google Analytics
            and Meta to see how visitors use the site and which ads work. No names, emails or phone numbers are shared
            with them. <Link href="/privacy#cookies" className="font-semibold text-rust">Privacy policy</Link>
          </p>
          {panel === "settings" && (
            <p className="m-0 text-sm font-semibold">
              Right now: analytics and ads cookies are {allowed ? "on" : "off"}.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button type="button" onClick={() => saveConsent("granted")} className={buttonClass("dark", "sm:flex-1")}>
            {panel === "settings" ? "Allow all cookies" : "Accept"}
          </button>
          <button type="button" onClick={() => saveConsent("denied")} className={buttonClass("outline", "sm:flex-1")}>
            Only necessary
          </button>
          {panel === "settings" && (
            <button
              type="button"
              onClick={closeCookieSettings}
              className="min-h-[52px] rounded-full px-5 text-[15px] font-semibold text-ink-soft underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
            >
              Close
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
