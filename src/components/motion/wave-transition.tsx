"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getPage, pageFromHash, setPage } from "./page-store";
import { COL, GLYPHS, RGB, drawScene, syncPalette, type SceneKey } from "./transition-scenes";
import { TOKEN, readMs } from "../../lib/tokens";
import { TransitionOverlay } from "./transition-overlay";

/** WAVE TRANSITION: a tide washes up the screen whenever the visitor changes page.
 *  The water is themed by where they are going (news is a printing press, events a calendar, partners two networks
 *  linking up...), with binary and code flung off the crest. The page changes while the screen is covered, then the
 *  back edge rises and reveals it. It intercepts internal links and answers a "cosiss:wave" event (intro hand-off). */

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let A_MS = 820; // refreshed from --dur-wave-in each time a wave starts
const HOLD_MS = 1000;
let B_MS = 880; // refreshed from --dur-wave-out
const WELCOME_HOLD_MS = 2100; // the welcome screen has more to read

export function WaveTransition() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const [scene, setScene] = useState<SceneKey>("home");
  const sceneRef = useRef<SceneKey>("home");

  useEffect(() => {
    const canvas = canvasRef.current!;
    const label = labelRef.current!;
    const ctx = canvas.getContext("2d")!;
    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
    };
    resize();
    window.addEventListener("resize", resize);

    // Glyph spray riding the crest.
    const specks = Array.from({ length: 64 }, (_, i) => ({ x: ((i * 97) % 1000) / 1000, s: 12 + (i % 4) * 4, v: 0.4 + (i % 7) / 9, o: ((i * 31) % 100) / 100, g: i }));

    const edge = (x: number, base: number, t: number, A: number, layer: number, flip: number) => {
      const u = x / W;
      return base + flip * (
        A * (0.58 * Math.sin(u * 7.2 + t * 2.6 + layer * 0.9) + 0.32 * Math.sin(u * 15.5 - t * 3.7 + layer * 1.7) + 0.1 * Math.sin(u * 31 + t * 5.1))
        + A * 0.9 * (u - 0.5) * Math.sin(layer + 1.2) // a lean, so the crest rolls across rather than lying flat
      );
    };

    let running = false;
    let t0 = 0;
    let onHold: (() => Promise<void>) | null = null;
    let phase: "a" | "hold" | "wait" | "b" = "a";
    let holdStart = 0;
    let holdFor = HOLD_MS;
    let done: (() => void) | null = null;
    let pending: { url: URL; opts: { replace?: boolean; scene?: SceneKey } } | null = null; // a tab clicked while a wave is running

    const bodyPath = (topBase: number, botBase: number, t: number, A: number, step: number) => {
      ctx.beginPath();
      for (let x = 0; x <= W + step; x += step) {
        const y = edge(x, topBase + 92, t, A, 4, 1);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      for (let x = W + step; x >= 0; x -= step) ctx.lineTo(x, edge(x, botBase, t * 0.9, A * 0.8, 7, -1));
      ctx.closePath();
    };

    const draw = (now: number) => {
      // rAF's timestamp can precede performance.now() taken at start, so clamp to avoid a negative t on frame 1
      now = Math.max(now, t0);
      const t = (now - t0) / 1000;
      let eA = 0, eB = 0;
      if (phase === "a") eA = ease(Math.min(1, (now - t0) / A_MS));
      else if (phase === "hold" || phase === "wait") eA = 1;
      else { eA = 1; eB = ease(Math.min(1, (now - holdStart) / B_MS)); }
      const m = 170;
      const topBase = H + m - eA * (H + 2 * m);
      const botBase = H + m - eB * (H + 2 * m);
      const A = 38 + 70 * Math.sin(Math.PI * Math.min(1, Math.max(eA, 0.001))) * (1 - eB * 0.4);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const layers = [
        { off: 0, col: COL.gold },
        { off: 16, col: COL.foam },
        { off: 30, col: COL.waveBright },
        { off: 54, col: COL.waveRoyal },
      ];
      const step = Math.max(8, Math.round(W / 140));
      const bottomEdge = (x: number) => edge(x, botBase, t * 0.9, A * 0.8, 7, -1);
      layers.forEach((L, i) => {
        ctx.beginPath();
        for (let x = 0; x <= W + step; x += step) {
          const y = edge(x, topBase + L.off, t, A, i, 1);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        for (let x = W + step; x >= 0; x -= step) ctx.lineTo(x, bottomEdge(x));
        ctx.closePath();
        ctx.fillStyle = L.col;
        ctx.fill();
      });

      // The water itself: the themed scene, clipped to the body of the wave.
      ctx.save();
      bodyPath(topBase, botBase, t, A, step);
      ctx.clip();
      drawScene(sceneRef.current, ctx, W, H, t);
      ctx.restore();

      // Bright scan line riding the front edge, and a thin one on the trailing edge.
      ctx.lineJoin = "round";
      ctx.lineWidth = 3; ctx.strokeStyle = `rgba(${RGB.WHITE},.9)`;
      ctx.beginPath();
      for (let x = 0; x <= W + step; x += step) { const y = edge(x, topBase - 3, t, A, 0, 1); x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${RGB.BLUE},.7)`;
      ctx.beginPath();
      for (let x = 0; x <= W + step; x += step) { const y = bottomEdge(x) + 4; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();

      // Code flung up off the crest: the glyphs belong to the destination.
      const glyphs = GLYPHS[sceneRef.current];
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      specks.forEach((p) => {
        const x = ((p.x + t * 0.03 * p.v) % 1) * W;
        const cy = edge(x, topBase, t, A, 0, 1);
        const rise = ((t * p.v * 1.4 + p.o) % 1);
        const spray = cy - rise * (50 + 110 * p.v);
        ctx.font = `700 ${p.s}px ui-monospace, Menlo, Consolas, monospace`;
        ctx.fillStyle = `rgba(${RGB.WHITE},${(1 - rise) * 0.9})`;
        ctx.fillText(glyphs[(p.g + Math.floor(t * 3 * p.v)) % glyphs.length], x, spray);
      });
    };

    const loop = (now: number) => {
      if (!running) return;
      if (phase === "a" && now - t0 >= A_MS) {
        phase = "hold"; holdStart = now;
        label.classList.add("on");
        onHold?.().then(() => { phase = "wait"; holdStart = performance.now(); });
      }
      if (phase === "wait" && now - holdStart >= holdFor) { phase = "b"; holdStart = now; label.classList.remove("on"); label.classList.add("off"); }
      draw(now);
      if (phase === "b" && now - holdStart >= B_MS) {
        running = false;
        canvas.style.display = "none";
        label.style.display = "none";
        label.classList.remove("on", "off");
        busy.current = false;
        done?.();
        const next = pending; pending = null;
        if (next) go(next.url, next.opts);
        return;
      }
      requestAnimationFrame(loop);
    };

    const run = (key: SceneKey, covered: () => Promise<void>) =>
      new Promise<void>((resolve) => {
        busy.current = true;
        sceneRef.current = key;
        setScene(key);
        holdFor = key === "welcome" ? WELCOME_HOLD_MS : HOLD_MS;
        onHold = covered; done = resolve; phase = "a";
        label.classList.remove("on", "off");
        label.style.display = "flex";
        canvas.style.display = "block";
        syncPalette(); A_MS = readMs(TOKEN.durWaveIn); B_MS = readMs(TOKEN.durWaveOut);
        running = true; t0 = performance.now();
        requestAnimationFrame(loop);
      });

    const closeMenus = () => document.querySelectorAll("dialog[open]").forEach((d) => (d as HTMLDialogElement).close());

    /** Which scene goes with a destination. */
    const sceneFor = (url: URL, forced?: SceneKey): SceneKey => {
      if (forced) return forced;
      if (url.pathname.startsWith("/credits")) return "credits";
      if (url.pathname === window.location.pathname) return pageFromHash(url.hash) as SceneKey;
      return url.pathname.startsWith("/home") && window.location.pathname === "/" ? "welcome" : "home";
    };

    /** Switches the visible page (same route): no scroll, the page itself is swapped while the screen is covered. */
    const showPage = (url: URL) => {
      const html = document.documentElement;
      html.style.scrollBehavior = "auto";
      setPage(pageFromHash(url.hash));
      window.scrollTo(0, 0);
      html.style.scrollBehavior = "";
      if (url.hash !== window.location.hash) window.history.pushState(null, "", url.pathname + url.search + url.hash);
    };

    const go = (url: URL, opts: { replace?: boolean; scene?: SceneKey } = {}) => {
      if (busy.current) { pending = { url, opts }; return; }
      const samePage = url.pathname === window.location.pathname;
      void run(sceneFor(url, opts.scene), async () => {
        closeMenus();
        if (samePage) { showPage(url); return; }
        const target = url.pathname + url.search + url.hash;
        if (opts.replace) router.replace(target); else router.push(target);
        const start = performance.now();
        await new Promise<void>((res) => {
          const poll = () => {
            if (window.location.pathname === url.pathname || performance.now() - start > 3500) setTimeout(res, 200);
            else setTimeout(poll, 40);
          };
          poll();
        });
      });
    };

    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.hasAttribute("data-nowave")) return;
      let url: URL;
      try { url = new URL(a.href, window.location.href); } catch { return; }
      if (url.origin !== window.location.origin) return;
      const samePath = url.pathname === window.location.pathname && url.search === window.location.search;
      if (samePath && url.hash === "#main") return; // skip link
      if (samePath && url.pathname.startsWith("/home")) {
        e.preventDefault(); e.stopPropagation();
        if (pageFromHash(url.hash) === getPage()) { window.scrollTo({ top: 0, behavior: "smooth" }); return; } // already here
        if (reduced()) { closeMenus(); showPage(url); return; }
        go(url);
        return;
      }
      if (samePath && url.hash === window.location.hash) return;
      if (reduced()) return;
      e.preventDefault();
      e.stopPropagation();
      go(url);
    };

    const onWave = (e: Event) => {
      const href = (e as CustomEvent<{ href: string; replace?: boolean; scene?: SceneKey }>).detail;
      if (reduced()) { href.replace ? router.replace(href.href) : router.push(href.href); return; }
      go(new URL(href.href, window.location.href), { replace: href.replace, scene: href.scene });
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("cosiss:wave", onWave);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("cosiss:wave", onWave);
      window.removeEventListener("resize", resize);
      running = false;
    };
  }, [router]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[300]" style={{ display: "none" }} />
      <div ref={labelRef} aria-hidden="true" className="tw-overlay pointer-events-none fixed inset-0 z-[301] items-center justify-center px-5 text-center" style={{ display: "none" }}>
        <TransitionOverlay scene={scene} />
      </div>
    </>
  );
}

