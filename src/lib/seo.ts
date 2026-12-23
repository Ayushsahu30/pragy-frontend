import type { Metadata } from "next";
import { site } from "@/content/site";

/** Public address of the website, without a slash at the end. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://acenshun.com").replace(/\/+$/, "");

/** The picture in link previews. A page with its own openGraph settings loses the shared one, so it is set again here. */
const previewImage = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "Acenshun - Look better. With a plan. A structured approach to looksmaxing.",
};

/**
 * Title, description and main address (canonical) for a public page. The
 * canonical tells Google that links with ?utm_... tags are the same page.
 * Pages that must stay out of Google set `robots: { index: false }` instead.
 */
export function pageMetadata({
  title,
  description,
  path,
  fullTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  /** Use the title as it is, without "| Acenshun" after it. */
  fullTitle?: boolean;
}): Metadata {
  return {
    title: fullTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_IN",
      url: path,
      title,
      description,
      images: [previewImage],
    },
  };
}
