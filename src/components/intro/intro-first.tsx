"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/** Same key the intro writes when the visitor presses "Explore CoSISS" (see cosiss-intro.tsx). */
const SEEN_KEY = "cosiss-intro-seen";

/** Guarantees the intro comes first. Put it on the website page: if this browser tab has not seen the intro yet,
 *  the visitor is sent to "/" (the intro). Until the check finishes a plain cover hides the page, so the website never
 *  flashes before the redirect. Without JavaScript the cover is removed, so nobody is locked out.
 *  If storage is blocked we cannot tell, so we let the visitor in rather than risk a redirect loop. */
export function IntroFirst() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(SEEN_KEY) !== null; } catch { seen = true; }
    if (seen) setChecked(true);
    else router.replace("/");
  }, [router]);

  if (checked) return null;
  return (
    <>
      <div aria-hidden="true" className="intro-cover fixed inset-0 z-[100] bg-background" />
      <noscript><style>{".intro-cover{display:none}"}</style></noscript>
    </>
  );
}
