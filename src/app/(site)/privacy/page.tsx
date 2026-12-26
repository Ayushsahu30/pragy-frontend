import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { CookieSettingsButton } from "@/components/tracking/ConsentBanner";
import { site } from "@/content/site";
import { orPlaceholder } from "@/lib/format";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "What personal data Acenshun collects, why we use it, who we share it with, how long we keep it, and the rights you have over it.",
  path: "/privacy",
});

// DRAFT: to be reviewed by a lawyer before launch (India's DPDP Act 2023).
export default function PrivacyPage() {
  const business = orPlaceholder(site.businessName, "Business name");
  const email = orPlaceholder(site.supportEmail, "Support email");

  return (
    <LegalPage title="Privacy Policy" updated="27 December 2026">
      <p>
        This policy explains what personal data {site.name}, run by {business} (“we”, “us”), collects through this website, why we collect
        it, and how you can control it.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account details:</strong> your name, email address and phone number, and your Google account’s name
          and email if you sign in with Google.
        </li>
        <li>
          <strong>Personal training applications:</strong> your name, age, email, phone number, height
          and weight, and what you choose to tell us about your goals, budget, training and health. Only our team can see
          your answers, and they use them only to talk to you about coaching.
        </li>
        <li>
          <strong>Free webinars:</strong> your email address and, if you choose to give them, your name and phone
          number. We use them to send you the joining link and remind you about the webinar.
        </li>
        <li>
          <strong>Purchases and bookings:</strong> what you bought, when, and the time of any call you booked.
        </li>
        <li>
          <strong>Payments:</strong> payments are processed by Razorpay. We do not see or store your card number, UPI
          PIN or CVV.
        </li>
        <li>
          <strong>Usage data:</strong> pages visited, buttons clicked, how far you scroll, how much of a course or
          video you view, your approximate city and country, and the device and browser used. This comes from Google
          Analytics and, for our ads, Meta (see “Cookies, analytics and ads” below).
        </li>
        <li>
          <strong>Where you came from:</strong> the link or website that brought you to us (for example an Instagram
          story, a YouTube video, a Google search or one of our ads). We save this with your account, orders,
          coaching applications and free webinar bookings, to see which of our posts and ads work.
        </li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To create your account and log you in</li>
        <li>To give you access to what you bought, and to stop accounts being shared</li>
        <li>To schedule calls and contact you about your coaching</li>
        <li>To send receipts, reminders and, if you agreed, marketing messages</li>
        <li>To understand how the website is used, which pages, posts and ads work, and to improve the website</li>
        <li>To show our ads to people who may be interested, and to measure what our ads bring in</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>
        Only with trusted service providers that help us run this website, such as payments, call booking, email,
        sign-in, hosting, analytics and advertising, and only what each of them needs for that work. We do not sell
        your data.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your account data while your account is active. If you ask us to delete your account, we delete your
        personal data within 30 days, except payment and invoice records, which we keep for as long as Indian tax and
        accounting law requires.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete your data, or withdraw consent to marketing messages, by writing to{" "}
        {email}.
      </p>

      <h2 id="cookies">Cookies, analytics and ads</h2>
      <p>Cookies are small files a website keeps in your browser. We use two kinds:</p>
      <ul>
        <li>
          <strong>Necessary:</strong> they keep you logged in, keep payments safe (Razorpay) and remember your cookie
          choice. The website does not work without them, so they cannot be switched off.
        </li>
        <li>
          <strong>Analytics and ads:</strong> Google Analytics, to count visits and see how the website is used, and
          Meta (Facebook and Instagram), to measure our ads and show them to people who may be interested. They see
          what you do on this website, but we never give them your name, email or phone number in readable form. When
          we tell Meta about a purchase, your email and phone are first turned into a scrambled code (hashing) that Meta
          can only match to an account it already knows.
        </li>
      </ul>
      <p>
        <strong>Visitors in the European Union, the UK, Norway, Iceland, Liechtenstein and Switzerland:</strong>{" "}
        analytics and ad cookies are only used after you press “Accept” on our cookie banner. If you choose “Only
        necessary”, Google Analytics may still receive anonymous, cookie-free signals (such as a page being viewed),
        which cannot be linked to you.
      </p>
      <p>
        <strong>Everyone else:</strong> analytics and ad cookies are on when you visit. You can switch them off at any
        time in <CookieSettingsButton className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-rust underline" />{" "}
        (also at the bottom of every page), or by blocking cookies in your browser. Logging in does not work if you
        block all cookies.
      </p>
      <p>
        Google keeps analytics data for 14 months. You can also use Google’s own opt-out add-on
        (tools.google.com/dlpage/gaoptout) and your Facebook or Instagram ad settings.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy: {email}. See also our <Link href="/contact">contact page</Link>.
      </p>
    </LegalPage>
  );
}
