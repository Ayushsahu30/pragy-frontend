import { consultationFaqs, discoveryFaqs, guidebookFaqs, videoCourseFaqs, type Question } from "@/content/faqs";
import { prices, skoolPriceUsd, type Price } from "@/content/prices";
import { formatINR } from "@/lib/format";
import { site } from "@/content/site";

/** Text for each product's sales page. Prices come from prices.ts. */
export type Product = {
  /** Title in Google and in the browser tab ("| Acenshun" is added after it). */
  metaTitle: string;
  /** The grey text under the title in Google. About 150 characters. */
  metaDescription: string;
  /** What it is, for the facts Google and AI tools read (src/lib/structured-data.ts). */
  schemaType: "Course" | "Service";
  /** Its plain name for those facts, when `title` is a sentence. */
  schemaName?: string;
  eyebrow: string;
  title: string;
  intro: string;
  includesTitle: string;
  includes: string[];
  /** What the course covers, shown on its own page (not on the home page). */
  topics?: string[];
  price: Price;
  priceLabel: string;
  priceNotes: string[];
  /** `track`: count clicks on this button (for buttons that leave the website). */
  cta: { label: string; href: string; external?: boolean; track?: "skool" };
  ctaNote?: string;
  /** Questions and answers at the bottom of the page. */
  faqs?: Question[];
};

// Buying is built in Phase 4. Until then, "Buy" buttons go to the login page.
const buyHref = "/login";
const team = `₹${prices.teamCall.amount}`;

export const products = {
  // Reached only from ad links; not linked from the landing page.
  webinar: {
    metaTitle: "Live Looksmaxing Webinar with Pragy",
    metaDescription:
      "Join a live online looksmaxing session with Pragy Gurjar, founder of Acenshun. Learn what to work on first and ask your questions live.",
    schemaType: "Service",
    eyebrow: "Live webinar",
    title: "Webinar with Pragy",
    intro: "A live online session with Pragy, our founder. Learn what to work on first for your appearance, and ask your questions live.",
    includesTitle: "What you get",
    includes: [
      "A live session with Pragy",
      "The date and private Google Meet link by email, right after payment",
      "Reminder emails the day before and 1 hour before",
      "Questions answered live",
    ],
    price: prices.webinar,
    priceLabel: "Webinar seat",
    priceNotes: [
      site.nextWebinar
        ? `Next session: ${site.nextWebinar.date}, ${site.nextWebinar.time}.`
        : "The next date will be announced soon.",
      "Non-refundable, unless the webinar is cancelled.",
    ],
    cta: { label: site.nextWebinar ? "Book my seat" : "Log in to get notified", href: buyHref },
  },

  pdfCourse: {
    metaTitle: "Looksmaxing Guidebook: Skin, Jawline & Face",
    metaDescription: `The Acenshun Guidebook is a practical looksmaxing course you read online: skin, jawline, eye area, facial fat and more. ${formatINR(prices.pdfCourse.amount)} for 30 days of access.`,
    schemaType: "Course",
    eyebrow: "01 — Reading course",
    title: "The Acenshun Guidebook",
    intro: "A practical introduction to our approach to maximising your looks.",
    includesTitle: "What you get",
    includes: [
      "Structured educational guide",
      "Learn at your own pace",
      "Read inside your private course dashboard",
      "30-day access",
    ],
    // The modules of the Guidebook (Admin → PDF course). Change this list when the modules change.
    topics: [
      "Eye area",
      "Skin",
      "Jawline",
      "Facial proportions and profile",
      "Facial symmetry and muscle balance",
      "Nose",
      "Facial fat, hollow cheeks and debloating",
    ],
    price: prices.pdfCourse,
    priceLabel: "The Acenshun Guidebook",
    priceNotes: [
      "One payment for 30 days. It does not renew.",
      "Course access is unlocked in your private dashboard after successful payment.",
      "Non-refundable.",
    ],
    cta: { label: "Get the Guidebook", href: buyHref },
    faqs: guidebookFaqs,
  },

  videoCourse: {
    metaTitle: "Looksmaxing Video Course + Community",
    metaDescription: `Learn looksmaxing through video lessons on skincare, hair, grooming, jawline, posture and fitness, with a members’ community on Skool. $${skoolPriceUsd} a month.`,
    schemaType: "Course",
    eyebrow: "02 — The Complete Experience",
    title: "Video Course + Community",
    intro: "Go beyond reading. Learn through detailed video lessons and become part of the community.",
    includesTitle: "What you get",
    includes: [
      "Full video course",
      "Structured educational modules",
      "Access to our Skool community",
      "Member-only resources and extras",
      "Learn at your own pace",
    ],
    // From the modules on Skool. The medicine, peptide and compound lessons are left out on purpose:
    // payment and ad platforms are strict about them on a public page.
    topics: [
      "Facial ratios and tracking progress",
      "Skincare routine and sunscreen",
      "Hair and beard",
      "Grooming and hygiene",
      "Eye area and dark circles",
      "Nose, cheekbones and midface",
      "Jawline",
      "Lips, teeth and gums",
      "Forward growth",
      "Posture and height",
      "Hormones, sleep and recovery",
      "Fat loss",
      "Muscle building and workouts",
      "Lighting",
      "Voice, fragrance and presence",
    ],
    price: prices.videoCourse,
    priceLabel: "The Complete Experience",
    priceNotes: [
      `You join and pay on Skool, where the video course and community are: $${skoolPriceUsd} a month (about ${formatINR(prices.videoCourse.amount)}; your bank converts it).`,
      "Non-refundable.",
    ],
    cta: site.skoolUrl
      ? { label: "Join the Community", href: site.skoolUrl, external: true, track: "skool" }
      : { label: "Join the Community", href: buyHref },
    faqs: videoCourseFaqs,
  },

  teamCall: {
    metaTitle: "Looksmaxing Discovery Session",
    metaDescription: `Not sure where to start with looksmaxing? Talk to the Acenshun team for 30 minutes on Google Meet. ${formatINR(prices.teamCall.amount)}, refundable if you attend and don’t join a programme.`,
    schemaType: "Service",
    schemaName: "Looksmaxing discovery session",
    eyebrow: "Not sure where to start?",
    title: "Let’s figure that out first.",
    intro:
      "Not everyone needs the same approach. Book a discovery session with our team. We’ll understand your goals, assess where you currently stand and help you identify the right course or coaching option.",
    includesTitle: "In the session",
    includes: [
      "Discuss your appearance goals.",
      "Understand which areas need attention.",
      "Get a recommendation on where to start.",
    ],
    price: prices.teamCall,
    priceLabel: "Discovery session",
    priceNotes: [
      "100% refundable if you don’t join a programme.",
      `If you join one of our programmes within 15 days of booking, your ${team} payment is adjusted against the programme price.`,
      "If you attend the call and decide not to join a programme, you receive a full refund. Ask for it on WhatsApp within 15 days of booking. A missed call is not refunded.",
      "One change per booking: you can ask once to cancel or reschedule, and only one reschedule is allowed. No-show means no refund.",
    ],
    cta: { label: "Book Your Discovery Session", href: buyHref },
    ctaNote: "Pick your time slot, then pay.",
    faqs: discoveryFaqs,
  },

  consultation: {
    metaTitle: "1-on-1 Looksmaxing Consultation with Pragy",
    metaDescription:
      "Book a private 30-minute online consultation with looksmaxing coach Pragy Gurjar. Discuss your physique, skincare, grooming and next steps.",
    schemaType: "Service",
    schemaName: "Private looksmaxing consultation with Pragy Gurjar",
    eyebrow: "Direct access to Pragy",
    title: "Want Pragy’s personal advice?",
    intro:
      "Sometimes you don’t need an entire coaching programme. You just need an experienced perspective on your current situation. Book a private 30-minute consultation with Pragy, our founder.",
    includesTitle: "During the session, you can discuss",
    includes: [
      "Your current physique and appearance goals.",
      "Your skincare, grooming and lifestyle routine.",
      "Areas you want to improve.",
      "What Pragy would prioritise in your situation.",
      "Your next steps.",
    ],
    price: prices.consultation,
    priceLabel: "30 minutes · Private 1-on-1 session",
    priceNotes: [
      "This session is non-refundable. If you’re unsure whether you need personal guidance, start with the refundable discovery session.",
      "One change per booking: you can ask once to reschedule, and only one reschedule is allowed. No-show means no refund.",
    ],
    cta: { label: "Book a Private Session", href: buyHref },
    ctaNote: "Pick your time slot, then pay.",
    faqs: consultationFaqs,
  },
} satisfies Record<string, Product>;
