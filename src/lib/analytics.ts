import { REGION_COOKIE } from "@/lib/region";

/**
 * Google Analytics 4 with Google's Consent Mode.
 *
 * - GA only runs where NEXT_PUBLIC_GA_ID is set: in Vercel that is the live
 *   site (Production) only, so tests on staging and laptops never reach the
 *   live reports. There, events are written to the browser console instead.
 * - Europe (see lib/region.ts): nothing is stored on the device until the
 *   visitor presses "Accept" on the banner. Until then GA only gets anonymous,
 *   cookie-free signals (Consent Mode), and Google estimates the rest.
 * - Everywhere else tracking is on, and anyone can switch it off in "Cookie
 *   settings" (footer). The choice is kept in localStorage.
 * - Never send names, emails or phone numbers to GA (Google forbids it).
 */

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

export type ConsentChoice = "granted" | "denied";
const CONSENT_KEY = "acn_consent";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
    dataLayer?: unknown[];
  }
}

/** "eu" when the visitor must agree before tracking starts. */
export function visitorRegion(): "eu" | "world" {
  if (typeof document === "undefined") return "world";
  return new RegExp(`(?:^|; )${REGION_COOKIE}=eu(?:;|$)`).test(document.cookie) ? "eu" : "world";
}

/** What the visitor chose on the banner or in Cookie settings, if anything. */
export function storedChoice(): ConsentChoice | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

/** True when tracking cookies may be used for this visitor. */
export function trackingAllowed(): boolean {
  const choice = storedChoice();
  return choice ? choice === "granted" : visitorRegion() !== "eu";
}

/** Consent Mode settings for gtag. */
export function consentSettings(granted: boolean) {
  const value = granted ? "granted" : "denied";
  return { analytics_storage: value, ad_storage: value, ad_user_data: value, ad_personalization: value };
}

// ---- The banner's state, shared with React (useSyncExternalStore) ----

const listeners = new Set<() => void>();
let settingsOpen = false;

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
const notify = () => listeners.forEach((l) => l());

/** "banner": first visit in Europe. "settings": opened from the footer. */
export function consentPanel(): "banner" | "settings" | null {
  if (settingsOpen) return "settings";
  return visitorRegion() === "eu" && storedChoice() === null ? "banner" : null;
}

export function openCookieSettings() {
  settingsOpen = true;
  notify();
}

export function closeCookieSettings() {
  settingsOpen = false;
  notify();
}

/** Saves the visitor's choice and tells GA at once. */
export function saveConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
  window.gtag?.("consent", "update", consentSettings(choice === "granted"));
  settingsOpen = false;
  notify();
}

// ---- Events ----

type Params = Record<string, string | number | boolean | undefined | Record<string, unknown>[]>;

/**
 * Sends an event to Google Analytics (on the live site), e.g.
 * track("generate_lead", { form: "coaching" }). Elsewhere it is only logged.
 */
export function track(name: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  if (!GA_ID || !window.gtag) {
    console.info("[analytics]", name, params);
    return;
  }
  window.gtag("event", name, params);
}

/**
 * Runs before GA's script: sets the starting consent (from the region cookie
 * and any saved choice) and the GA property. Kept as a string because it must
 * run before anything else on the page.
 */
export function gaBootstrap(id: string): string {
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
var c=null;try{c=localStorage.getItem(${JSON.stringify(CONSENT_KEY)});}catch(e){}
var eu=/(?:^|; )${REGION_COOKIE}=eu(?:;|$)/.test(document.cookie);
var v=(c?c==="granted":!eu)?"granted":"denied";
gtag("consent","default",{analytics_storage:v,ad_storage:v,ad_user_data:v,ad_personalization:v});
gtag("js",new Date());gtag("config",${JSON.stringify(id)});`;
}
