import Script from "next/script";
import { GA_ID, gaBootstrap } from "@/lib/analytics";

/** Google Analytics 4 with Consent Mode. Only on the live site (NEXT_PUBLIC_GA_ID). */
export default function GoogleAnalytics() {
  if (!GA_ID) return null;
  return (
    <>
      <Script id="ga-consent" strategy="afterInteractive">
        {gaBootstrap(GA_ID)}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="afterInteractive" />
    </>
  );
}
