/**
 * "Which link brought this person." When a visitor arrives, we note the link's
 * tags (utm_source, utm_medium, utm_campaign, utm_content) or, without tags,
 * the website that sent them (Instagram, YouTube, Google…). Kept in this
 * browser and sent with sign-ups, orders and coaching forms, for our own
 * "sales by source" report. Never sent to Google or Meta.
 *
 * Two values: `first`, the first link that ever brought them (kept forever),
 * and `last`, the latest link that wasn't a direct visit (replaced each time).
 *
 * Tag links like: https://acenshun.com/?utm_source=instagram&utm_medium=story&utm_campaign=launch
 */

export type Touch = {
  source: string;
  medium: string;
  campaign?: string;
  content?: string;
  /** The page they landed on, without its query (no personal data). */
  landing?: string;
  /** The website that sent them (host only). */
  referrer?: string;
  at?: string;
};

export type Attribution = { first?: Touch; last?: Touch };

const KEY = "acn_attr";
const SENT_KEY = "acn_attr_sent";

/** Websites that are steps of our own flows (logins, payments), not sources. */
const IGNORED_REFERRERS = [
  "acenshun.com",
  "localhost",
  "vercel.app",
  "vercel.com", // the Vercel login in front of staging
  "razorpay.com",
  "accounts.google.com",
  "cal.com",
];

/** Known websites: host ending → source / medium. */
const KNOWN_REFERRERS: [string, string, string][] = [
  ["instagram.com", "instagram", "social"],
  ["facebook.com", "facebook", "social"],
  ["fb.com", "facebook", "social"],
  ["youtube.com", "youtube", "social"],
  ["youtu.be", "youtube", "social"],
  ["whatsapp.com", "whatsapp", "social"],
  ["wa.me", "whatsapp", "social"],
  ["t.co", "x", "social"],
  ["x.com", "x", "social"],
  ["twitter.com", "x", "social"],
  ["linkedin.com", "linkedin", "social"],
  ["reddit.com", "reddit", "social"],
  ["skool.com", "skool", "referral"],
  ["bing.com", "bing", "organic"],
  ["duckduckgo.com", "duckduckgo", "organic"],
  ["yahoo.com", "yahoo", "organic"],
];

const tag = (value: string | null) => {
  const v = value?.trim().toLowerCase().replace(/\s+/g, "-").slice(0, 100);
  return v && /^[\p{L}\p{N} ._\-+/:|()&%]+$/u.test(v) ? v : undefined;
};

const endsWithHost = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

/** The source of this page visit, or null when it is a step inside our own flows. */
function currentTouch(): Touch | null {
  const url = new URL(window.location.href);
  const params = url.searchParams;
  let refHost = "";
  try {
    refHost = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : "";
  } catch {
    refHost = "";
  }
  const base = { landing: url.pathname.slice(0, 300), referrer: refHost || undefined, at: new Date().toISOString() };

  const utmSource = tag(params.get("utm_source"));
  if (utmSource) {
    return {
      ...base,
      source: utmSource,
      medium: tag(params.get("utm_medium")) ?? "link",
      campaign: tag(params.get("utm_campaign")),
      content: tag(params.get("utm_content")),
    };
  }
  if (params.has("gclid")) return { ...base, source: "google", medium: "ad" };

  if (refHost && IGNORED_REFERRERS.some((d) => endsWithHost(refHost, d))) return null;

  // Meta adds fbclid to links clicked in Instagram and Facebook (ads and posts).
  if (params.has("fbclid")) {
    const fromFacebook = refHost.includes("facebook") || refHost === "fb.com";
    return { ...base, source: fromFacebook ? "facebook" : "instagram", medium: "social" };
  }
  if (refHost) {
    if (/(^|\.)google\.[a-z.]+$/.test(refHost)) return { ...base, source: "google", medium: "organic" };
    const known = KNOWN_REFERRERS.find(([d]) => endsWithHost(refHost, d));
    if (known) return { ...base, source: known[1], medium: known[2] };
    return { ...base, source: refHost.replace(/^www\./, "").slice(0, 100), medium: "referral" };
  }
  return { ...base, source: "direct", medium: "none" };
}

export function readAttribution(): Attribution | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    const value = raw ? (JSON.parse(raw) as Attribution) : undefined;
    return value?.first || value?.last ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Notes this visit's source. Call once per page load. */
export function captureAttribution() {
  const touch = currentTouch();
  if (!touch) return;
  const saved = readAttribution() ?? {};
  const next: Attribution = { ...saved };
  if (!next.first) next.first = touch;
  // A direct visit never replaces a real link.
  if (touch.source !== "direct" || !next.last) next.last = touch;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing: nothing is kept.
  }
}

/** Whether this browser already sent the source for this account. */
export function sourceSentFor(userId: string): boolean {
  try {
    return localStorage.getItem(SENT_KEY) === userId;
  } catch {
    return true;
  }
}

export function markSourceSent(userId: string) {
  try {
    localStorage.setItem(SENT_KEY, userId);
  } catch {
    // ignore
  }
}
