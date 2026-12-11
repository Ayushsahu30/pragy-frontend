"use client";

import type { ReactNode } from "react";
import { buttonClass, type ButtonVariant } from "@/components/ui";
import { track } from "@/lib/analytics";
import { readAttribution } from "@/lib/attribution";

/**
 * A button that leaves the website (e.g. "Join on Skool") and counts the
 * click: in our admin (Sales → Skool clicks, by source) and in Google Analytics.
 * The link always opens, even if counting fails.
 */
export default function OutboundButton({
  href,
  target,
  variant = "dark",
  className = "",
  children,
}: {
  href: string;
  /** What is counted, e.g. "skool". */
  target: "skool";
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}) {
  function count() {
    track(`${target}_click`);
    // keepalive: the count is still sent while the new tab opens.
    void fetch(`/api/clicks/${target}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attribution: readAttribution() }),
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => undefined);
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={count} className={buttonClass(variant, className)}>
      {children}
    </a>
  );
}
