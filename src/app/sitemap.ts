import type { MetadataRoute } from "next";
import { visibleArticles } from "@/content/articles";
import { SITE_URL } from "@/lib/seo";

/**
 * The pages we want in Google. Add new public pages here. Left out on purpose:
 * the hidden coaching plans page (never list it) and /webinar (only for ads).
 */
const pages = [
  "",
  "/about",
  "/pdf-course",
  "/video-course",
  "/team-call",
  "/consultation",
  "/personal-training",
  "/contact",
  "/privacy",
  "/terms",
  "/refund-policy",
  "/shipping-policy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...(visibleArticles.length > 0 ? [{ url: `${SITE_URL}/blog` }] : []),
    ...visibleArticles.map((article) => ({
      url: `${SITE_URL}/blog/${article.slug}`,
      lastModified: article.updated ?? article.date,
    })),
  ];
}
