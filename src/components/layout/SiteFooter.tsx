import Link from "next/link";
import { ChatIcon, InstagramIcon, ShieldIcon, YouTubeIcon } from "@/components/icons";
import { visibleArticles } from "@/content/articles";
import { legalLinks, pageLinks, site } from "@/content/site";
import BrandLogo from "@/components/BrandLogo";
import { CookieSettingsButton } from "@/components/tracking/ConsentBanner";

const articleLinks = visibleArticles.length > 0 ? [{ href: "/blog", label: "Articles" }] : [];

export default function SiteFooter() {
  const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach";

  return (
    <footer className="bg-ink px-6 pb-10 pt-14 text-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-x-14 gap-y-7">
          <div className="flex flex-col gap-2">
            {/* Small phones: a smaller logo, or it would push the page wider than the screen. */}
            <BrandLogo tone="silver" height={44} className="mb-2 max-[380px]:[zoom:0.75]" />
            <p className="m-0 max-w-[320px] text-[15px] text-mist">
              {site.tagline} {site.motto}
            </p>
            <a
              href={site.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2 inline-flex w-fit items-center gap-2 rounded py-2 text-[15px] font-medium text-white no-underline hover:text-peach ${focus}`}
            >
              <InstagramIcon />@{site.instagram.handle}
            </a>
            <a
              href={site.youtube.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex w-fit items-center gap-2 rounded py-2 text-[15px] font-medium text-white no-underline hover:text-peach ${focus}`}
            >
              <YouTubeIcon />
              YouTube: @{site.youtube.handle}
            </a>
            <a
              href={`mailto:${site.supportEmail}`}
              className={`inline-flex w-fit items-center gap-2 rounded py-2 text-[15px] font-medium text-white no-underline hover:text-peach ${focus}`}
            >
              {site.supportEmail}
            </a>
            <a
              href={`https://wa.me/${site.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex w-fit items-center gap-2 rounded py-2 text-[15px] font-medium text-white no-underline hover:text-peach ${focus}`}
            >
              <ChatIcon />
              WhatsApp: +{site.whatsappNumber.replace(/^(91)(\d{5})(\d{5})$/, "$1 $2 $3")}
            </a>
          </div>
          <nav aria-label="Footer" className="flex max-w-[640px] flex-col gap-4">
            <ul className="m-0 flex list-none flex-wrap gap-x-8 gap-y-1 p-0 text-[15px] font-medium">
              {[...pageLinks, ...articleLinks].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={`inline-block rounded py-3 text-white no-underline hover:text-peach ${focus}`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="m-0 flex list-none flex-wrap gap-x-8 gap-y-1 border-t border-ink-deep p-0 pt-4 text-[15px] font-medium">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={`inline-block rounded py-3 text-white no-underline hover:text-peach ${focus}`}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton
                  className={`inline-block cursor-pointer rounded border-0 bg-transparent py-3 font-sans text-[15px] font-medium text-white hover:text-peach ${focus}`}
                />
              </li>
            </ul>
          </nav>
        </div>

        <p className="m-0 flex max-w-[640px] items-start gap-3 rounded-2xl bg-ink-deep p-4 text-sm text-mist">
          <ShieldIcon className="mt-0.5 flex-none text-peach" />
          We never ask for your OTP, UPI PIN or card CVV. Pay only through this website or our Skool page.
        </p>

        <div className="border-t border-ink-deep pt-6 text-sm text-mist">
          © {site.copyrightYear} {site.name}, run by {site.fullName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
