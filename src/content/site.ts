/**
 * Brand details used across the website.
 * Empty strings are details the client has not sent yet: sections that
 * need them hide the missing part, so nothing broken shows on the live site.
 */
export const site = {
  /** The brand. The site speaks as "we at Acenshun"; Pragy is the founder. */
  name: "Acenshun",
  /** The founder, in his own sections ("Meet Pragy", his journey) and for the consultation. */
  fullName: "Pragy Gurjar",
  tagline: "Look better. With a plan.",
  /** Short line under the tagline in the footer. */
  motto: "Education. Structure. Consistency.",
  description:
    "Acenshun, founded by Pragy Gurjar: a structured approach to maximising your looks. Physique, facial aesthetics, skin, hair, grooming, nutrition, posture and style.",

  /** The founder's first name as shown on the site. */
  trainerName: "Pragy",

  instagram: {
    handle: "itspragygurjar",
    url: "https://www.instagram.com/itspragygurjar/",
  },

  youtube: {
    handle: "itspragygurjar",
    url: "https://www.youtube.com/@itspragygurjar",
  },

  /** Numbers shown in the hero. Empty ones are hidden. */
  stats: {
    followers: "175K+",
    clientsCoached: "150+",
    /** Hidden while empty (removed at Ayush's request, 1 Dec 2026). */
    countries: "",
  },

  /** Team WhatsApp number, country code first, digits only, e.g. "919876543210". */
  whatsappNumber: "919343892309",

  /** Details for the contact and legal pages. */
  supportEmail: "workpragygurjar@gmail.com",
  /** Pragy sells as an individual (not a company, not GST-registered). */
  businessName: "Pragy Gurjar",
  businessType: "Individual (sole proprietor)",
  /** City-level only: the full home address is not shown publicly. */
  businessAddress: "Indore, Madhya Pradesh, India",
  courtCity: "Indore, Madhya Pradesh",
  /** "Last updated" date on the legal pages. Change it whenever their text changes. */
  legalUpdated: "5 December 2026",

  /** Link to the Skool community, for the video course ($29 a month on Skool). */
  skoolUrl: "https://www.skool.com/acenshun-8838/about",

  /**
   * The next scheduled webinar. `null` hides the webinar date everywhere.
   * From Phase 4 this comes from the admin dashboard instead of this file.
   */
  nextWebinar: null as { date: string; time: string } | null,

  copyrightYear: 2026,
};

/** Main menu. Links start with "/" so they also work from other pages. */
export const navLinks = [
  { href: "/#trainer", label: "About" },
  { href: "/#results", label: "Results" },
  { href: "/#courses", label: "Courses" },
  { href: "/#start", label: "Where to start" },
  { href: "/#one-on-one", label: "Consultation" },
  { href: "/#personal-training", label: "Coaching" },
  { href: "/#faq", label: "FAQ" },
];

/** Page links in the footer. They also help Google find every page. */
export const pageLinks = [
  { href: "/about", label: "About" },
  { href: "/pdf-course", label: "Guidebook" },
  { href: "/video-course", label: "Video course" },
  { href: "/team-call", label: "Discovery session" },
  { href: "/consultation", label: "Consultation" },
  { href: "/personal-training", label: "Personal coaching" },
];

export const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/shipping-policy", label: "Shipping & Delivery" },
  { href: "/contact", label: "Contact" },
];
