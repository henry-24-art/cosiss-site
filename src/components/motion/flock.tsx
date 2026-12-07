"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/** FLOCK: cards that move like a flight of birds as the page scrolls.
 *  - Arriving: each card swoops in along a curved path from alternating sides, banking (rolling) into place.
 *  - Travelling: scroll speed makes every card lean and drift sideways, each with its own lag, so a row ripples.
 *  - Leaving: as a card passes the top of the screen it peels away to one side.
 *  One shared scroll loop drives every card (reads first, then writes), so cost stays flat. */

type Item = { el: HTMLElement; dir: number; row: number; k: number; lag: number; sway: number; live: boolean };
const items = new Set<Item>();
let raf = 0;
let lastY = 0;
let vel = 0;
let listening = false;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function frame() {
  raf = 0;
  const vh = window.innerHeight || 800;
  const narrow = window.innerWidth < 700;
  const spread = narrow ? 0.45 : 1;
  const y = window.scrollY;
  vel += (y - lastY - vel) * 0.2;
  lastY = y;

  const list = Array.from(items);
  const rects = list.map((it) => it.el.getBoundingClientRect()); // all reads first

  let busy = Math.abs(vel) > 0.15;
  list.forEach((it, n) => {
    const r = rects[n];
    const f = (r.top + r.height / 2) / vh; // 1.1 below the fold … 0 mid-screen … -0.1 above
    const e = clamp((1.1 - f) / 0.55, 0, 1);
    const ee = 1 - Math.pow(1 - e, 3);
    const x = clamp((0.38 - f) / 0.55, 0, 1);
    const xe = x * x;
    const d = it.dir;

    it.sway += (clamp(vel, -90, 90) * it.k - it.sway) * it.lag;
    if (Math.abs(it.sway) > 0.1) busy = true;

    const arc = Math.sin((1 - ee) * Math.PI);
    const tx = ((1 - ee) * d * (170 + it.row * 50) + arc * d * 60 + xe * -d * 110 + it.sway * d * 0.55) * spread;
    const ty = (1 - ee) * (210 + it.row * 45) - xe * 120;
    const rot = (1 - ee) * d * -13 + xe * -d * 10 + clamp(it.sway * 0.1, -6, 6);
    const sc = 1 - xe * 0.07 - (1 - ee) * 0.05;
    const op = clamp(ee * 1.7, 0, 1) * (1 - xe * 0.55);

    const settled = e >= 1 && x <= 0 && Math.abs(it.sway) < 0.1;
    if (settled) {
      if (it.live) { it.el.style.transform = ""; it.el.style.opacity = ""; it.el.style.willChange = ""; it.live = false; }
      return;
    }
    it.live = true;
    it.el.style.willChange = "transform, opacity";
    it.el.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    it.el.style.opacity = op.toFixed(3);
    if (e < 1 || x > 0) busy = true;
  });

  if (busy && !raf) raf = requestAnimationFrame(frame);
}

function kick() {
  if (!raf) raf = requestAnimationFrame(frame);
}

function register(it: Item) {
  items.add(it);
  if (!listening) {
    listening = true;
    lastY = window.scrollY;
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick, { passive: true });
  }
  kick();
}

function unregister(it: Item) {
  items.delete(it);
  if (!items.size && listening) {
    listening = false;
    window.removeEventListener("scroll", kick);
    window.removeEventListener("resize", kick);
  }
}

export function Flock({
  as: Tag = "div",
  index = 0,
  className = "",
  children,
}: {
  as?: ElementType;
  /** Position in its row or list: sets the side it arrives from and how far it trails. */
  index?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const it: Item = {
      el,
      dir: index % 2 === 0 ? -1 : 1,
      row: index % 3,
      k: 0.5 + ((index * 37) % 10) / 20, // 0.5 - 0.95: each bird leans a different amount
      lag: 0.07 + ((index * 53) % 9) / 80, // and reacts a different speed
      sway: 0,
      live: false,
    };
    register(it);
    return () => unregister(it);
  }, [index]);
  return (
    <Tag ref={ref} className={className} style={{ "--i": index } as CSSProperties}>
      {children}
    </Tag>
  );
}
