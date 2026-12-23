import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eyebrow } from "@/components/ui";
import { visibleArticles } from "@/content/articles";
import { formatDay } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Looksmaxing Articles & Guides",
  description: "Clear, honest articles on looksmaxing from the Acenshun team: skin, jawline, face bloating, grooming, fitness and where to start.",
  path: "/blog",
});

export default function BlogPage() {
  if (visibleArticles.length === 0) notFound();

  return (
    <section aria-labelledby="blog-title" className="px-6 pb-20 pt-12 md:pb-26 md:pt-18">
      <div className="mx-auto flex max-w-[900px] flex-col gap-6">
        <Eyebrow>Articles</Eyebrow>
        <h1 id="blog-title" className="m-0 font-serif text-[clamp(44px,6vw,72px)] font-medium leading-none tracking-[-0.01em]">
          Looksmaxing, explained simply.
        </h1>
        <p className="m-0 max-w-[600px] text-[19px] text-ink-soft">
          Short, honest answers to common questions about looking better.
        </p>
        <ul className="m-0 mt-6 flex list-none flex-col border-b border-sand p-0">
          {visibleArticles.map((article) => (
            <li key={article.slug} className="border-t border-sand">
              <Link
                href={`/blog/${article.slug}`}
                className="group flex flex-col gap-2 rounded py-7 text-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
              >
                <h2 className="m-0 font-serif text-[30px] font-medium leading-[1.15] group-hover:text-rust">{article.title}</h2>
                <p className="m-0 text-base text-ink-soft">{article.description}</p>
                <span className="text-sm text-ink-soft">{formatDay(article.updated ?? article.date)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
