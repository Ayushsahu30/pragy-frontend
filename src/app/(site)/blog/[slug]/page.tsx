import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { ButtonLink, Eyebrow, proseClass } from "@/components/ui";
import { articles, visibleArticles } from "@/content/articles";
import { formatDay } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { articleGraph } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

// Every article, also the ones not approved yet: Next.js needs at least one
// here. Those answer "not found" on the live site (see findArticle).
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

async function findArticle(params: Props["params"]) {
  const { slug } = await params;
  return visibleArticles.find((article) => article.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await findArticle(params);
  return pageMetadata({
    title: article.metaTitle ?? article.title,
    description: article.description,
    path: `/blog/${article.slug}`,
  });
}

export default async function ArticlePage({ params }: Props) {
  const article = await findArticle(params);
  const more = visibleArticles.filter((other) => other.slug !== article.slug).slice(0, 3);

  return (
    <article className="px-6 pb-20 pt-12 md:pb-26 md:pt-18">
      <JsonLd data={articleGraph(article)} />
      <div className="mx-auto flex max-w-[760px] flex-col gap-5">
        <Link href="/blog" className="w-fit rounded py-2 no-underline focus-visible:outline-2 focus-visible:outline-rust">
          <Eyebrow>← All articles</Eyebrow>
        </Link>
        <h1 className="m-0 font-serif text-[clamp(38px,5vw,60px)] font-medium leading-[1.05] tracking-[-0.01em]">
          {article.title}
        </h1>
        <p className="m-0 text-sm text-ink-soft">
          By the Acenshun team · {article.updated ? "Updated" : "Published"} {formatDay(article.updated ?? article.date)}
        </p>
        <div className="mt-2 flex flex-col gap-2 rounded-[28px] border border-line bg-cream p-6 sm:p-7">
          <span className="text-sm font-semibold text-rust">The short answer</span>
          <p className="m-0 text-[17px]">{article.shortAnswer}</p>
        </div>

        <div className={proseClass}>{article.body}</div>

        <p className="m-0 mt-4 border-t border-sand pt-5 text-sm text-ink-soft">
          This article is general information, not medical advice. Results vary from person to person.
        </p>

        <div className="mt-4 flex flex-col items-start gap-4 rounded-[28px] bg-peach p-7">
          <h2 className="m-0 font-serif text-[30px] font-medium leading-[1.15]">Not sure where to start?</h2>
          <p className="m-0 text-base text-ink-soft">
            Talk to our team for 30 minutes. We’ll help you see what to work on first.
          </p>
          <ButtonLink href="/team-call">Book a discovery session</ButtonLink>
        </div>

        {more.length > 0 && (
          <nav aria-label="More articles" className="mt-6 flex flex-col gap-3">
            <h2 className="m-0 font-serif text-[30px] font-medium leading-[1.15]">Read next</h2>
            <ul className="m-0 flex list-none flex-col p-0">
              {more.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={`/blog/${other.slug}`}
                    className="inline-block rounded py-2.5 font-semibold text-ink underline underline-offset-4 hover:text-rust focus-visible:outline-2 focus-visible:outline-rust"
                  >
                    {other.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </article>
  );
}
