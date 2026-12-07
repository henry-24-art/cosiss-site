/** Neural-network background for the hero: drifting nodes, faint links, gold signal pulses that travel along links,
 *  and gold links to the pointer. Plain canvas, no libraries, no gradients.
 *  Colours come from the --primary and --accent CSS variables, so light/dark and the rebrand follow automatically.
 *  Performance: capped node count (fewer on phones), pauses off-screen and in hidden tabs, devicePixelRatio capped at 2.
 *  Accessibility: with prefers-reduced-motion it draws one still frame and never animates. Returns a cleanup function. */
export type NeuralOptions = { linkDistance?: number; density?: number; maxNodes?: number; geometry?: boolean };

export function startNeuralNetwork(canvas: HTMLCanvasElement, opts: NeuralOptions = {}): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const { linkDistance = 160, density = 0.00007, maxNodes = 64, geometry = false } = opts;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  type N = { x: number; y: number; vx: number; vy: number; r: number; hub: boolean };
  type Signal = { a: number; b: number; t: number };
  let w = 0, h = 0, raf = 0, running = false, onScreen = true, last = 0, lastSignal = 0, clock = 0;
  let nodes: N[] = [];
  let signals: Signal[] = [];
  const pointer = { x: -9999, y: -9999 };
  let colors = { primary: "#315caa", accent: "#d6aa28" } /* fallback only; real values come from --primary / --accent */;

  const readColors = () => {
    const s = getComputedStyle(canvas);
    colors = { primary: s.getPropertyValue("--primary").trim() || colors.primary, accent: s.getPropertyValue("--accent").trim() || colors.accent };
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cap = w < 640 ? 24 : maxNodes;
    const count = Math.max(12, Math.min(cap, Math.round(w * h * density)));
    nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      hub: i % 9 === 0, r: i % 9 === 0 ? 3.2 : 2.2,
    }));
    signals = [];
    draw();
  };

  const step = (dt: number, now: number) => {
    clock += dt;
    for (const n of nodes) {
      // subtle mouse interaction: nodes drift gently away from the pointer
      const dx = n.x - pointer.x, dy = n.y - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 14400 && d2 > 1) { const f = (1 - Math.sqrt(d2) / 120) * 0.012; n.vx += (dx / Math.sqrt(d2)) * f; n.vy += (dy / Math.sqrt(d2)) * f; }
      n.vx = Math.max(-0.4, Math.min(0.4, n.vx)); n.vy = Math.max(-0.4, Math.min(0.4, n.vy));
      n.x += n.vx * dt * 0.06; n.y += n.vy * dt * 0.06;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    if (now - lastSignal > 700 && signals.length < 5 && nodes.length > 1) {
      lastSignal = now;
      const a = Math.floor(Math.random() * nodes.length);
      let b = -1, best = linkDistance * linkDistance;
      nodes.forEach((m, j) => { if (j === a) return; const d = (m.x - nodes[a].x) ** 2 + (m.y - nodes[a].y) ** 2; if (d < best) { best = d; b = j; } });
      if (b >= 0) signals.push({ a, b, t: 0 });
    }
    signals = signals.filter((s) => (s.t += dt / 800) < 1);
  };

  /** Mathematical geometry layer: concentric polygons (3..7 sides) counter-rotating around a focal point,
   *  with the vertices of neighbouring rings joined, a slow lattice that echoes the logo's quadrants. */
  const drawGeometry = () => {
    const cx = w * (w < 760 ? 0.5 : 0.72), cy = h * 0.5, base = Math.min(w, h) * (w < 760 ? 0.42 : 0.5);
    const rings = w < 760 ? 4 : 6;
    ctx.strokeStyle = colors.primary; ctx.lineWidth = 1;
    let prev: [number, number][] = [];
    for (let k = 0; k < rings; k++) {
      const sides = 3 + k, r = base * ((k + 1) / rings), rot = (clock / 1000) * 0.05 * (k % 2 ? -1 : 1) + k * 0.4;
      const pts: [number, number][] = [];
      for (let i = 0; i < sides; i++) { const a = rot + (i / sides) * Math.PI * 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      ctx.globalAlpha = 0.22; ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
      if (prev.length) {
        ctx.globalAlpha = 0.09; ctx.beginPath();
        pts.forEach(([x, y], i) => { const q = prev[i % prev.length]; ctx.moveTo(x, y); ctx.lineTo(q[0], q[1]); }); ctx.stroke();
      }
      prev = pts;
    }
    ctx.fillStyle = colors.accent; ctx.globalAlpha = 0.9;
    prev.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); });
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    if (geometry) drawGeometry();
    ctx.strokeStyle = colors.primary;
    const L2 = linkDistance * linkDistance;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d2 = (nodes[i].x - nodes[j].x) ** 2 + (nodes[i].y - nodes[j].y) ** 2;
        if (d2 < L2) {
          ctx.globalAlpha = (1 - Math.sqrt(d2) / linkDistance) * 0.6;
          ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
        }
      }
    }
    ctx.strokeStyle = colors.accent;
    for (const n of nodes) {
      const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
      if (d < 170) { ctx.globalAlpha = (1 - d / 170) * 0.7; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke(); }
    }
    for (const n of nodes) {
      ctx.globalAlpha = n.hub ? 1 : 0.75;
      ctx.fillStyle = n.hub ? colors.accent : colors.primary;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = colors.accent; ctx.globalAlpha = 1;
    for (const s of signals) {
      const a = nodes[s.a], b = nodes[s.b];
      ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * s.t, a.y + (b.y - a.y) * s.t, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const loop = (now: number) => {
    if (!running) return;
    step(Math.min(now - (last || now), 50), now); last = now;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (reduce || running || !onScreen || document.hidden) return; running = true; last = 0; raf = requestAnimationFrame(loop); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  const parent = canvas.parentElement;
  const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
  const onLeave = () => { pointer.x = pointer.y = -9999; };
  const onVisibility = () => (document.hidden ? stop() : start());

  readColors(); resize(); start();
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? start() : stop(); }); io.observe(canvas);
  const mo = new MutationObserver(() => { readColors(); if (!running) draw(); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
  document.addEventListener("visibilitychange", onVisibility);
  if (!reduce) { parent?.addEventListener("pointermove", onMove); parent?.addEventListener("pointerleave", onLeave); }

  return () => {
    stop(); ro.disconnect(); io.disconnect(); mo.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    parent?.removeEventListener("pointermove", onMove); parent?.removeEventListener("pointerleave", onLeave);
  };
}
