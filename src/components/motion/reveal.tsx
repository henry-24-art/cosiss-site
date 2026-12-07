"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/** Scroll reveal. Content is visible by default (works without JavaScript). On mount, anything that is still below the
 *  fold is "armed" (hidden), then released with a staggered transition when it scrolls into view.
 *  `index` staggers siblings. Respects prefers-reduced-motion via CSS. */
export function Reveal({
  as: Tag = "div",
  index = 0,
  className = "",
  curtain = false,
  children,
}: {
  as?: ElementType;
  index?: number;
  className?: string;
  /** Image wipe: a navy curtain slides away instead of fading the element. */
  curtain?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9) return; // already on screen: leave visible
    el.dataset.reveal = "armed";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.reveal = "in";
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`${className} ${curtain ? "curtain" : ""}`} style={{ "--i": index } as CSSProperties}>
      {children}
    </Tag>
  );
}
