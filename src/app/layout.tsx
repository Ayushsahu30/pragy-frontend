import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { Suspense } from "react";
import WebinarBar from "@/components/layout/WebinarBar";
import ConsentBanner from "@/components/tracking/ConsentBanner";
import GoogleAnalytics from "@/components/tracking/GoogleAnalytics";
import Tracking from "@/components/tracking/Tracking";
import { site } from "@/content/site";
import "./globals.css";

// Heading font
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

// Body font
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  // Full site address, used to build absolute links for the link preview image.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://acenshun.com"),
  title: {
    default: `${site.name} | ${site.tagline.replace(/\.$/, "")}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
};

// Shared by every page. Site pages add the header and footer in (site)/layout.tsx;
// login pages and the dashboard have their own layouts.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-[17px] leading-[1.6] text-ink">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        {/* Suspense: on pages with an id in the address, the bar needs the address first. */}
        <Suspense fallback={null}>
          <WebinarBar />
        </Suspense>
        {children}
        <ConsentBanner />
        <Tracking />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
