import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalPage from "@/components/LegalPage";
import { prices } from "@/content/prices";
import { ptPlans } from "@/content/pt-plans";
import { site } from "@/content/site";
import { formatINR, formatPrice } from "@/lib/format";

export const metadata: Metadata = pageMetadata({
  title: "Refund Policy",
  description: "What can be refunded at Acenshun, how to ask for a refund of the discovery session, and the rules for cancelling or rescheduling a call.",
  path: "/refund-policy",
});

/** Number of days after booking in which the discovery session can be refunded. */
const refundWindowDays = 15;

export default function RefundPolicyPage() {
  const team = formatINR(prices.teamCall.amount);
  const whatsappUrl = `https://wa.me/${site.whatsappNumber}`;

  return (
    <LegalPage title="Refund Policy" updated={site.legalUpdated}>
      <p>
        Only the {team} discovery session can be refunded. Every other purchase is final, except a webinar that we
        cancel.
      </p>

      <h2>{team} discovery session: refundable</h2>
      <ul>
        <li>If you attend the session and decide not to join a programme, you get a full refund of the {team}.</li>
        <li>
          You must ask for the refund on WhatsApp within {refundWindowDays} days of booking the session. Requests after{" "}
          {refundWindowDays} days are not accepted.
        </li>
        <li>
          If you join a programme within {refundWindowDays} days of booking, the {team} is adjusted against the
          programme price instead of refunded (with a personal code shown in My account).
        </li>
        <li>If you do not join the call (a no-show), there is no refund.</li>
      </ul>

      <h2>{team} coaching credit code</h2>
      <p>
        After you book the discovery session, My account shows a personal code worth {team} for a personal coaching
        plan.
      </p>
      <ul>
        <li>
          It works for {refundWindowDays} days after you book the session. After that it expires and cannot be
          extended.
        </li>
        <li>It works only on personal coaching plans, not on courses, webinars or calls.</li>
        <li>It can be used once, only by your own account. It cannot be shared, transferred or exchanged for cash.</li>
        <li>
          You get either the refund or the credit, not both. If your {team} is refunded, the code stops working.
        </li>
        <li>A missed call (no-show) is not refunded, but the code still works within the {refundWindowDays} days.</li>
      </ul>

      <h2>Cancelling or rescheduling a call</h2>
      <p>These rules apply to both the {team} discovery session and the private consultation.</p>
      <ul>
        <li>You cannot cancel or move a call yourself, on this website or through the calendar email.</li>
        <li>
          <strong>One request per booking.</strong> From My account, choose &ldquo;Cancel or reschedule&rdquo; and tell
          us the reason. It also opens WhatsApp so you can send it to our team. You can send only one request for each
          booking.
        </li>
        <li>
          Our team reviews your reason and replies on WhatsApp. We may refund the call (only where this policy allows),
          offer a new time, or keep the booking as it is.
        </li>
        <li>
          <strong>Only one reschedule is allowed.</strong> Tell us the dates and times you are free, and our team picks
          the new time. After a call is moved once, no further changes are possible.
        </li>
        <li>
          <strong>No-show:</strong> if you do not join within 15 minutes of the start time, including at a new time we
          gave you, there is no refund and no new time.
        </li>
        <li>If the call cannot happen because of a technical problem on our side (for example Google Meet fails), we
          give you a new time for free.</li>
        <li>Once our team decides not to refund a call, that decision is final.</li>
      </ul>

      <h2>Webinar: refunded only if cancelled</h2>
      <p>
        Webinar seats are not refundable. If we cancel a webinar, everyone who paid for it gets a full refund
        automatically.
      </p>

      <h2>Everything else: no refund</h2>
      <p>The following are not refundable once paid:</p>
      <ul>
        <li>The {formatINR(prices.consultation.amount)} private consultation with Pragy</li>
        <li>The Acenshun Guidebook ({formatPrice(prices.pdfCourse)})</li>
        <li>The video course and community ({formatPrice(prices.videoCourse)}, paid on Skool)</li>
        <li>Personal coaching plans ({ptPlans.map((plan) => plan.name).join(", ")})</li>
      </ul>

      <h2>How to ask for a refund</h2>
      <p>
        Message us on WhatsApp at{" "}
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          +{site.whatsappNumber}
        </a>{" "}
        with the email address on your account and the date you booked the discovery session.
      </p>

      <h2>How refunds are paid</h2>
      <p>
        Approved refunds go back to the original payment method. Banks usually take 5 to 7 working days to show the
        money in your account.
      </p>
    </LegalPage>
  );
}
