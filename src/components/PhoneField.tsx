"use client";

import { useId, useState } from "react";
import { countries, joinPhone, OTHER_COUNTRY, splitPhone } from "@/content/countries";

const fieldClass =
  "h-[52px] w-full rounded-[14px] border border-field bg-white px-4 font-sans text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rust";

/** "India +91": the text of a country in the list, also used to size the box. */
function countryLabel(iso: string) {
  const c = countries.find((x) => x.iso === iso);
  return c ? `${c.name} +${c.dial}` : "Other (type full number)";
}

/** The full number typed in a form that has a PhoneField, e.g. "+919876543210". */
export function readPhone(form: HTMLFormElement): string {
  const data = new FormData(form);
  return joinPhone(String(data.get("phoneCountry") ?? "IN"), String(data.get("phone") ?? ""));
}

/** Country code and phone number. The form reads them with readPhone(). */
export default function PhoneField({
  label = "Phone number",
  hint,
  defaultPhone,
  error,
  optional = false,
}: {
  label?: string;
  hint: string;
  /** A saved number to start with, e.g. "+919876543210". */
  defaultPhone: string | null;
  /** What is wrong with the number, shown right under it. */
  error?: string;
  optional?: boolean;
}) {
  const id = useId();
  const [country, setCountry] = useState(() => splitPhone(defaultPhone).country);
  const [local, setLocal] = useState(() => splitPhone(defaultPhone).local);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-phone`} className="text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-ink-soft"> (optional)</span>}
      </label>
      {/* The country box is as wide as the chosen country; a long one moves the number to the next line on phones. */}
      <div className="flex flex-wrap gap-2">
        <div className="relative h-[52px] max-w-full flex-none">
          <span aria-hidden="true" className="invisible block whitespace-nowrap pl-[21px] pr-10 text-base">
            {countryLabel(country)}
          </span>
          <select
            name="phoneCountry"
            aria-label="Country code"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className={`${fieldClass} absolute inset-0 cursor-pointer pr-2`}
          >
            {countries.map((c) => (
              <option key={c.iso} value={c.iso}>
                {countryLabel(c.iso)}
              </option>
            ))}
            <option value={OTHER_COUNTRY}>{countryLabel(OTHER_COUNTRY)}</option>
          </select>
        </div>
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required={!optional}
          placeholder={country === OTHER_COUNTRY ? "+44 7700 900123" : "98765 43210"}
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-phone-hint`}
          className={`${fieldClass} min-w-0 flex-[1_1_124px]`}
        />
      </div>
      {error && (
        <span role="alert" className="text-sm font-semibold text-rust-dark">
          {error}
        </span>
      )}
      <span id={`${id}-phone-hint`} className="text-[13px] text-ink-soft">
        {country === OTHER_COUNTRY ? "Type your full number starting with + and your country code." : hint}
      </span>
    </div>
  );
}
