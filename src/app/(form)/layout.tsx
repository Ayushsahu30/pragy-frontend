import Link from "next/link";
import BrandLogo, { BrandMark } from "@/components/BrandLogo";

/** Pages with one job (the coaching form): a small header and nothing else to click. */
export default function FormLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="px-4 pt-3.5 md:px-6">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-[1200px] items-center justify-between rounded-full border border-line bg-cream py-2 pl-5 pr-5"
        >
          <Link
            href="/"
            aria-label="Acenshun home"
            className="flex min-h-11 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
          >
            <BrandMark tone="brown" height={27} className="sm:hidden" />
            <BrandLogo tone="brown" height={27} className="max-sm:hidden" />
          </Link>
          <Link
            href="/"
            className="flex min-h-11 items-center rounded text-[15px] font-semibold text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
          >
            Back to website
          </Link>
        </nav>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
    </>
  );
}
