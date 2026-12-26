import type { Article } from "@/content/articles";
import type { Product } from "@/content/products";
import { site } from "@/content/site";
import { SITE_URL } from "@/lib/seo";

// Facts about the business for Google and AI search tools (schema.org, JSON-LD).
// Only put things here that visitors can also read on the page.

const organizationId = `${SITE_URL}/#organization`;
const founderId = `${SITE_URL}/#pragy-gurjar`;
const url = (path: string) => `${SITE_URL}${path}`;

const organization = {
  "@type": "Organization",
  "@id": organizationId,
  name: site.name,
  url: SITE_URL,
  logo: url("/apple-icon.png"),
  description: site.description,
  email: site.supportEmail,
  telephone: `+${site.whatsappNumber}`,
  address: { "@type": "PostalAddress", addressLocality: "Indore", addressRegion: "Madhya Pradesh", addressCountry: "IN" },
  founder: { "@id": founderId },
  sameAs: [site.instagram.url, site.youtube.url, site.skoolUrl],
};

const founder = {
  "@type": "Person",
  "@id": founderId,
  name: site.fullName,
  jobTitle: "Looksmaxing coach",
  url: url("/about"),
  image: url("/images/meet-pragy-main-photo.jpg"),
  worksFor: { "@id": organizationId },
  sameAs: [site.instagram.url, site.youtube.url],
};

const website = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: site.name,
  url: SITE_URL,
  inLanguage: "en",
  publisher: { "@id": organizationId },
};

export const siteGraph = { "@context": "https://schema.org", "@graph": [organization, founder, website] };

export const aboutGraph = {
  "@context": "https://schema.org",
  "@graph": [{ "@type": "AboutPage", url: url("/about"), mainEntity: { "@id": founderId } }, organization, founder],
};

/** A course or a call, with the price shown on its page. */
export function productGraph(
  product: Pick<Product, "title" | "schemaName" | "metaDescription" | "schemaType" | "topics" | "price">,
  path: string,
) {
  const { price } = product;
  const offer = {
    "@type": "Offer",
    url: url(path),
    category: "Paid",
    price: price.usd ?? price.amount,
    priceCurrency: price.usd ? "USD" : "INR",
  };
  const shared = {
    "@context": "https://schema.org",
    name: product.schemaName ?? product.title,
    description: product.metaDescription,
    url: url(path),
    provider: { "@type": "Organization", "@id": organizationId, name: site.name, url: SITE_URL },
    offers: offer,
  };
  if (product.schemaType === "Course") return { ...shared, "@type": "Course", inLanguage: "en", teaches: product.topics };
  return { ...shared, "@type": "Service" };
}

/** Personal coaching. No price: the team shares it after the application. */
export const coachingGraph = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Personal looksmaxing coaching",
  url: url("/personal-training"),
  provider: { "@type": "Organization", "@id": organizationId, name: site.name, url: SITE_URL },
};

export function articleGraph(article: Article) {
  const path = `/blog/${article.slug}`;
  const publisher = { "@type": "Organization", "@id": organizationId, name: site.name, url: SITE_URL };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: article.title,
        description: article.description,
        datePublished: article.date,
        dateModified: article.updated ?? article.date,
        inLanguage: "en",
        image: url("/opengraph-image.jpg"),
        mainEntityOfPage: url(path),
        author: publisher,
        publisher,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Articles", item: url("/blog") },
          { "@type": "ListItem", position: 3, name: article.title, item: url(path) },
        ],
      },
    ],
  };
}
