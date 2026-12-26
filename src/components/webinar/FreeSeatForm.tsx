"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FormError, TextField } from "@/components/apply/fields";
import PhoneField, { readPhone } from "@/components/PhoneField";
import { buttonClass } from "@/components/ui";
import { phoneProblem } from "@/content/countries";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/auth";
import { freeSeatEmail, rememberFreeSeat } from "@/lib/free-seat";
import { type NextWebinar, paymentsApi } from "@/lib/payments";
import { useSession } from "@/lib/session";

/**
 * Books a seat in a free webinar: no login and no payment, only the email is
 * needed. The joining link is emailed, never shown here, so people give an
 * address that works. Rendered only in the browser, once the webinar is loaded.
 */
export default function FreeSeatForm({ webinar }: { webinar: NextWebinar }) {
  const session = useSession();
  const user = session.status === "signed-in" ? session.user : null;
  const [bookedEmail, setBookedEmail] = useState(() => freeSeatEmail(webinar.id));
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const email = read("email").toLowerCase();
    const phone = read("phone") ? readPhone(form) : undefined;
    const problem = phone ? phoneProblem(phone) : null;
    setError("");
    setPhoneError(problem ?? "");
    if (problem) {
      form.querySelector<HTMLInputElement>("[name=phone]")?.focus();
      return;
    }

    setBusy(true);
    try {
      await paymentsApi.bookFreeSeat(webinar.id, { email, name: read("name") || undefined, phone });
      if (!bookedEmail) track("generate_lead", { form: "webinar" });
      rememberFreeSeat(webinar.id, email);
      setBookedEmail(email);
      setEditing(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "We couldn't book your seat. Please try again.");
    }
    setBusy(false);
  }

  if (bookedEmail && !editing) {
    return (
      <div role="status" className="mt-2 flex flex-col gap-3 rounded-3xl bg-peach p-6">
        <p className="m-0 font-serif text-[30px] font-medium leading-[1.1]">You’re in!</p>
        <p className="m-0 text-base">
          We’re sending your seat to <strong className="[overflow-wrap:anywhere]">{bookedEmail}</strong>. Check your inbox, and your spam
          folder too.
        </p>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="cursor-pointer self-start rounded border-0 bg-transparent p-0 py-2 text-left font-sans text-[15px] font-semibold text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
        >
          Wrong email, or nothing arrived? Send it again
        </button>
      </div>
    );
  }

  return (
    <form
      // Refilled once the login check is done.
      key={user?.id ?? "guest"}
      onSubmit={submit}
      className="mt-2 flex flex-col gap-4"
    >
      <TextField
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        maxLength={254}
        defaultValue={bookedEmail ?? user?.email ?? ""}
      />
      <TextField
        label="Name"
        unit="optional"
        name="name"
        autoComplete="name"
        maxLength={80}
        required={false}
        defaultValue={user?.name ?? ""}
      />
      <PhoneField
        label="WhatsApp number"
        optional
        hint="So our team can remind you on WhatsApp."
        defaultPhone={user?.phone ?? null}
        error={phoneError}
      />
      <FormError>{error}</FormError>
      <button
        type="submit"
        disabled={busy}
        className={buttonClass("dark", "w-full cursor-pointer border-0 font-sans text-[17px] disabled:opacity-60")}
      >
        {busy ? "Booking…" : "Book my free seat"}
      </button>
      <p className="m-0 text-sm text-ink-soft">
        No login, no payment. We email you the joining link and two reminders. See our{" "}
        <Link href="/privacy" className="font-semibold text-ink underline underline-offset-4">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
