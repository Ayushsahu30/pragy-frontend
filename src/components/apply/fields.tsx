"use client";

import { useId } from "react";

export const fieldClass =
  "h-[52px] w-full rounded-[14px] border border-field bg-white px-4 font-sans text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rust";

export const linkClass =
  "flex min-h-11 items-center justify-center rounded text-base font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust";

/** One required line of text or a number. */
export function TextField({
  label,
  unit,
  ...input
}: { label: string; unit?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
        {unit && <span className="font-normal text-ink-soft"> ({unit})</span>}
      </label>
      <input id={id} required className={fieldClass} {...input} />
    </div>
  );
}

/** An optional longer answer. */
export function TextArea({ name, label, hint }: { name: string; label: string; hint: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
      </label>
      <span id={`${id}-hint`} className="mb-1 text-sm text-ink-soft">
        {hint}
      </span>
      <textarea
        id={id}
        name={name}
        rows={3}
        maxLength={1000}
        aria-describedby={`${id}-hint`}
        className={`${fieldClass} h-[92px] resize-y py-3.5 leading-[1.45]`}
      />
    </div>
  );
}

/** Choices shown as boxes: "checkbox" = one or more, "radio" = only one. */
export function Choices({
  name,
  legend,
  hint,
  options,
  type,
  columns,
  required = false,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: readonly string[];
  type: "checkbox" | "radio";
  /** Tailwind grid columns, e.g. "sm:grid-cols-3". */
  columns: string;
  required?: boolean;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className={`p-0 text-[15px] font-semibold ${hint ? "mb-1" : "mb-2.5"}`}>{legend}</legend>
      {hint && <p className="m-0 mb-2.5 text-sm text-ink-soft">{hint}</p>}
      <div className={`grid gap-2 ${columns}`}>
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-[52px] cursor-pointer items-center gap-2.5 rounded-[14px] border border-field bg-white px-3.5 py-2 text-base leading-tight has-[:checked]:border-ink has-[:checked]:bg-peach has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-rust"
          >
            <input
              type={type}
              name={name}
              value={option}
              required={required}
              className="m-0 h-[19px] w-[19px] flex-none accent-ink"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FormError({ children }: { children: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="m-0 rounded-2xl bg-[#f7dcd3] p-3.5 text-[15px] text-rust-dark">
      {children}
    </p>
  );
}
