"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";
import { captureAttribution, markSourceSent, readAttribution, sourceSentFor } from "@/lib/attribution";
import { authApi } from "@/lib/auth";
import { useSession } from "@/lib/session";

/**
 * On every page load: notes which link brought the visitor, and once someone
 * is logged in, saves that link on their account (once per account and browser).
 * Also reports Google logins and sign-ups to analytics.
 */
export default function Tracking() {
  const session = useSession();
  const user = session.status === "signed-in" ? session.user : null;
  const fromGoogle = useRef<boolean | null>(null);

  useEffect(() => {
    captureAttribution();
    // Back from Google's sign-in page.
    fromGoogle.current = /^https:\/\/accounts\.google\.[a-z.]+\//.test(document.referrer);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (fromGoogle.current) {
      fromGoogle.current = false;
      track(user.needsProfile ? "sign_up" : "login", { method: "google" });
    }
    if (sourceSentFor(user.id)) return;
    const attribution = readAttribution();
    if (!attribution) return;
    authApi.saveSource(attribution).then(
      () => markSourceSent(user.id),
      () => undefined, // tried again on the next page load
    );
  }, [user]);

  return null;
}
