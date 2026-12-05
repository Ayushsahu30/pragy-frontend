"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Sends one analytics event when the page opens, e.g. a product page view. */
export default function TrackEvent({ name, params }: { name: string; params: Record<string, string | number> }) {
  const key = JSON.stringify(params);
  useEffect(() => {
    track(name, JSON.parse(key) as Record<string, string | number>);
  }, [name, key]);
  return null;
}
