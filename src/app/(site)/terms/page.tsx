import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { site } from "@/content/site";
import { orPlaceholder } from "@/lib/format";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description: "The terms for using acenshun.com: accounts, payments, calls, refunds, use of our content, and results and health.",
  path: "/terms",
});

// DRAFT: to be reviewed by a lawyer before launch.
export default function TermsPage() {
  const business = orPlaceholder(site.businessName, "Business name");
  const email = orPlaceholder(site.supportEmail, "Support email");
  const city = orPlaceholder(site.courtCity, "City");

  return (
    <LegalPage title="Terms & Conditions" updated={site.legalUpdated}>
      <p>
        These terms apply when you use this website or buy anything from {site.name}, run by {business}, an individual based in{" "}
        {site.businessAddress}. By creating an account or making a purchase, you agree to them.
      </p>

      <h2>What we offer</h2>
      <p>
        Looksmaxing education and coaching: courses, a webinar, calls and personal training. Everything is delivered
        online; nothing is shipped. Details and prices are shown on each product’s page, and how and when you get access
        is explained in our <Link href="/shipping-policy">Shipping &amp; Delivery Policy</Link>.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>An account is for one person. It can be active on one device at a time.</li>
        <li>Logging in on a new device logs out the previous one.</li>
        <li>You are responsible for the details you give us being correct.</li>
      </ul>

      <h2>Use of our content</h2>
      <p>
        Courses and materials are for your personal use only. You may not copy, record, share, resell or publish them.
        We may close an account that shares content, without a refund.
      </p>

      <h2>Payments</h2>
      <p>
        Prices are in Indian rupees, and the price shown is the full amount you pay. Payments are processed securely by
        Razorpay.
      </p>

      <h2>Calls</h2>
      <ul>
        <li>You pick the time of your call when you book it, and you must join at that time.</li>
        <li>
          You cannot cancel or move a call yourself. You can send one request per booking, to cancel or to reschedule,
          from My account. Our team reviews it and decides.
        </li>
        <li>
          Only one reschedule is allowed per booking. You tell us when you are free and our team picks the new time. No
          further changes are possible after that.
        </li>
        <li>
          If you do not join within 15 minutes of the start time, the call counts as a no-show: there is no refund and
          no new time.
        </li>
        <li>If the call cannot happen because of a technical problem on our side, we give you a new time for free.</li>
        <li>
          The discovery session comes with a personal coaching credit code. It works for 15 days after booking, once,
          only on a personal coaching plan and only for your own account. It cannot be shared or exchanged for cash,
          and it stops working if the session is refunded.
        </li>
      </ul>
      <p>
        The full rules are in our <Link href="/refund-policy">Refund Policy</Link>.
      </p>

      <h2>Refunds</h2>
      <p>
        Refunds follow our <Link href="/refund-policy">Refund Policy</Link>.
      </p>

      <h2>Results and health</h2>
      <p>
        Results differ from person to person and are not guaranteed. Our guidance is not medical advice. Check with a
        doctor before changing your diet or exercise, especially if you have a health condition.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent the law allows, our total liability for any claim is limited to the amount you paid for the
        product the claim is about.
      </p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India. Disputes are handled by the courts of {city}.</p>

      <h2>Contact</h2>
      <p>Questions about these terms: {email}.</p>
    </LegalPage>
  );
}
