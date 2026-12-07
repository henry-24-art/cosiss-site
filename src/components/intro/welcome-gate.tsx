"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import CosissIntro from "./cosiss-intro";

/** "/" is the intro. It plays once per browser tab: returning visitors in the same tab go straight to the website.
 *  - prefetch: the website is loaded in the background while the intro plays, so "Explore" opens it instantly.
 *  - replace (not push): the intro never sits in the history, so the Back button cannot trap people on "/". */
export function WelcomeGate() {
  const router = useRouter();
  useEffect(() => { router.prefetch("/home"); }, [router]);
  const enter = useCallback(() => {
    // The tide carries the visitor from the intro into the site (falls back to a plain replace for reduced motion).
    window.dispatchEvent(new CustomEvent("cosiss:wave", { detail: { href: "/home", replace: true, scene: "welcome" } }));
  }, []);
  return <CosissIntro oncePerVisit onEnter={enter} />;
}
