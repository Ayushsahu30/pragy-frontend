import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * Every search engine and AI search bot may read the website. Private pages are
 * not listed here on purpose: this file is public, and those pages already
 * carry their own "noindex", which bots can only see if they may open them.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
