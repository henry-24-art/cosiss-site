"use client";

import { useEffect, useRef, useState } from "react";
import { Backdrop } from "../shared/backdrop";

const WORDS = [
  { text: "Computing", strong: false },
  { text: "at", strong: false },
  { text: "MUBAS", strong: true },
  { text: "works", strong: false },
  { text: "best", strong: false },
  { text: "when", strong: false },
  { text: "students", strong: false },
  { text: "write", strong: false },
  { text: "real", strong: false },
  { text: "code,", strong: true },
  { text: "review", strong: false },
  { text: "one", strong: false },
  { text: "another's", strong: false },
  { text: "systems,", strong: false },
  { text: "and", strong: false },
  { text: "ship", strong: false },
  { text: "together.", strong: true },
];

/** Scroll-linked word-highlight moment (dealt from design-taste-frontend).
 *  Words stay readable at all times and intensify to full ink/accent as the band crosses the viewport. */
export function WordHighlightBand() {
  const ref = useRef<HTMLElement>(null);
  const [litCount, setLitCount] = useState(WORDS.length);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const start = vh * 0.88;
      const end = vh * 0.42;
      const t = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end + r.height * 0.4)));
      const atBottom = vh + window.scrollY >= document.documentElement.scrollHeight - 4;
      setLitCount(atBottom ? WORDS.length : Math.max(3, Math.round(t * WORDS.length)));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    raf = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={ref}
      aria-label="Society principle"
      data-moment="word-highlight"
      id="principle" className="on-dark bg-band py-28 lg:py-44"
    >
      <Backdrop kind="grid" />
      <Backdrop kind="aurora" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        <p className="label mb-8 text-accent">How we work</p>
        <p className="display max-w-6xl text-[clamp(2.4rem,6vw,5.5rem)] leading-[1.02] text-balance">
          {WORDS.map((w, idx) => {
            const on = idx < litCount;
            return (
              <span
                key={idx}
                className={`transition-colors duration-300 ${
                  on
                    ? w.strong
                      ? "text-accent"
                      : "text-white"
                    : "text-white/25"
                }`}
              >
                {w.text}
                {idx < WORDS.length - 1 ? " " : ""}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
