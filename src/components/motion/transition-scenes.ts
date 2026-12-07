/** TRANSITION SCENES: the artwork that fills the wave while a page change is happening.
 *  Each destination has its own scene, so the wave tells the visitor where they are going:
 *  news is a printing press with a ticker, events a calendar, partners two networks joining, and so on.
 *  Every scene is drawn on the same 2D canvas as the wave, clipped to the water. */

import { TOKEN, readColor, readRgb } from "../../lib/tokens";

/** Positive fractional part: always in [0, 1), even for negative input. */
const fract = (x: number) => ((x % 1) + 1) % 1;

export type SceneKey =
  | "welcome" | "home" | "about" | "activities" | "events" | "news"
  | "recognition" | "partners" | "connect" | "contact" | "credits";

type Ctx = CanvasRenderingContext2D;

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace';
/* Colours come from design tokens (src/app/globals.css) via lib/tokens. RGB holds "r,g,b" triples for rgba(),
   COL holds colours for gradient stops. Call syncPalette() when a transition starts so a theme change is picked up. */
const buildRgb = () => ({
  BLUE: readRgb(TOKEN.royalLight),
  SKY: readRgb(TOKEN.sceneSky),
  GOLD: readRgb(TOKEN.gold),
  WHITE: readRgb(TOKEN.white),
  INK: readRgb(TOKEN.sceneInk),
  NIGHT: readRgb(TOKEN.sceneNight),
});
const buildCol = () => ({
  ink: readColor(TOKEN.sceneInk),
  night: readColor(TOKEN.sceneNight),
  navy: readColor(TOKEN.sceneNavy),
  royalDeep: readColor(TOKEN.sceneRoyalDeep),
  royal: readColor(TOKEN.sceneRoyal),
  royalLight: readColor(TOKEN.sceneRoyalLight),
  gold: readColor(TOKEN.gold),
  foam: readColor(TOKEN.sceneFoam),
  waveBright: readColor(TOKEN.sceneWaveBright),
  waveRoyal: readColor(TOKEN.sceneWaveRoyal),
});
export const RGB = buildRgb();
export const COL = buildCol();
export function syncPalette() {
  Object.assign(RGB, buildRgb());
  Object.assign(COL, buildCol());
}

/** Characters flung off the wave crest, per scene. */
export const GLYPHS: Record<SceneKey, string> = {
  welcome: "01{}</>",
  home: "01",
  about: "+·x",
  activities: "{};</>=>",
  events: "0123456789",
  news: "NEWS■▮",
  recognition: "★✦",
  partners: "⇄∞+",
  connect: "))((@",
  contact: "@>_#",
  credits: "©·",
};

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cache = new Map<string, unknown>();
function memo<T>(key: string, W: number, H: number, make: () => T): T {
  const k = `${key}:${W}x${H}`;
  if (!cache.has(k)) { if (cache.size > 24) cache.clear(); cache.set(k, make()); }
  return cache.get(k) as T;
}

/* ---------------------------------------------------------------- shared pieces */

function base(ctx: Ctx, W: number, H: number, a = COL.night, b = COL.royal, glow = RGB.SKY) {
  const g = ctx.createLinearGradient(0, 0, W * 0.7, H);
  g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.65);
  r.addColorStop(0, `rgba(${glow},.28)`); r.addColorStop(1, `rgba(${glow},0)`);
  ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
}

function dotGrid(ctx: Ctx, W: number, H: number, step = 36, alpha = 0.09) {
  ctx.fillStyle = `rgba(${RGB.WHITE},${alpha})`;
  for (let x = step / 2; x < W; x += step) for (let y = step / 2; y < H; y += step) ctx.fillRect(x - 1, y - 1, 2, 2);
}

type Net = { x: number; y: number; vx: number; vy: number; side: number }[];
function makeNet(W: number, H: number, n: number, seed: number, split = false): Net {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const side = split ? (i % 2) : 0;
    const x = split ? (side ? 0.55 + r() * 0.4 : 0.05 + r() * 0.4) * W : r() * W;
    return { x, y: r() * H, vx: (r() - 0.5) * 26, vy: (r() - 0.5) * 26, side };
  });
}

/** Moves nodes, draws links between near ones and the nodes themselves. */
function drawNet(ctx: Ctx, W: number, H: number, nodes: Net, t: number, reach: number, split = false, grow = 1) {
  const pos = nodes.map((n) => ({
    x: split ? n.x + Math.sin(t * 0.8 + n.y) * 18 : ((n.x + n.vx * t) % W + W) % W,
    y: ((n.y + n.vy * t) % H + H) % H,
    side: n.side,
  }));
  ctx.lineWidth = 1.2;
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
    const d = Math.hypot(pos[i].x - pos[j].x, pos[i].y - pos[j].y);
    const cross = split && pos[i].side !== pos[j].side;
    const lim = cross ? reach * 1.7 * grow : reach;
    if (d < lim) {
      ctx.strokeStyle = cross ? `rgba(${RGB.GOLD},${(1 - d / lim) * 0.75})` : `rgba(${RGB.BLUE},${(1 - d / lim) * 0.5})`;
      ctx.beginPath(); ctx.moveTo(pos[i].x, pos[i].y); ctx.lineTo(pos[j].x, pos[j].y); ctx.stroke();
    }
  }
  pos.forEach((p, i) => {
    ctx.fillStyle = split && p.side ? `rgba(${RGB.GOLD},.95)` : `rgba(${RGB.WHITE},${i % 5 === 0 ? 0.95 : 0.6})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, i % 5 === 0 ? 4 : 2.4, 0, 6.283); ctx.fill();
  });
  return pos;
}

/* ---------------------------------------------------------------- circuit board (welcome) */

type Trace = { pts: [number, number][]; len: number[]; total: number; speed: number; off: number };
function makeTraces(W: number, H: number): Trace[] {
  const r = rng(7);
  const cell = Math.max(44, Math.round(Math.min(W, H) / 14));
  const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  return Array.from({ length: Math.round((cols * rows) / 7) }, () => {
    let x = Math.floor(r() * cols), y = Math.floor(r() * rows);
    let d = Math.floor(r() * 8);
    const pts: [number, number][] = [[x * cell, y * cell]];
    for (let s = 0; s < 4 + Math.floor(r() * 5); s++) {
      if (r() < 0.45) d = (d + (r() < 0.5 ? 1 : 7)) % 8; // bend by 45 degrees, like a PCB trace
      const run = 1 + Math.floor(r() * 3);
      x += dirs[d][0] * run; y += dirs[d][1] * run;
      pts.push([x * cell, y * cell]);
    }
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, len, total: len[len.length - 1], speed: 80 + r() * 140, off: r() * 1000 };
  });
}

function circuit(ctx: Ctx, W: number, H: number, t: number, gold = true) {
  const traces = memo("traces", W, H, () => makeTraces(W, H));
  ctx.lineJoin = "round";
  for (const tr of traces) {
    ctx.strokeStyle = `rgba(${RGB.BLUE},.2)`; ctx.lineWidth = 1.6;
    ctx.beginPath(); tr.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    const end = tr.pts[tr.pts.length - 1];
    ctx.strokeStyle = `rgba(${RGB.BLUE},.5)`; ctx.beginPath(); ctx.arc(end[0], end[1], 4, 0, 6.283); ctx.stroke();
    // a pulse of light travelling along the trace
    const at = (t * tr.speed + tr.off) % (tr.total + 120);
    for (let k = 0; k < 14; k++) {
      const s = at - k * 6;
      if (s < 0 || s > tr.total) continue;
      let i = 1; while (i < tr.len.length - 1 && tr.len[i] < s) i++;
      const u = (s - tr.len[i - 1]) / Math.max(1, tr.len[i] - tr.len[i - 1]);
      const x = tr.pts[i - 1][0] + (tr.pts[i][0] - tr.pts[i - 1][0]) * u;
      const y = tr.pts[i - 1][1] + (tr.pts[i][1] - tr.pts[i - 1][1]) * u;
      ctx.fillStyle = `rgba(${gold && tr.off % 3 < 1 ? RGB.GOLD : RGB.SKY},${(1 - k / 14) * 0.95})`;
      ctx.beginPath(); ctx.arc(x, y, 3.2 - k * 0.15, 0, 6.283); ctx.fill();
    }
  }
}

function codeRain(ctx: Ctx, W: number, H: number, t: number, alpha = 0.22) {
  const col = Math.max(22, Math.round(W / 46));
  ctx.font = `600 15px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "top";
  const r = rng(11);
  for (let x = col / 2; x < W; x += col) {
    const sp = 40 + r() * 120, off = r() * 2000, len = 6 + Math.floor(r() * 10);
    const head = (t * sp + off) % (H + len * 18);
    for (let k = 0; k < len; k++) {
      const y = head - k * 18;
      if (y < -18 || y > H) continue;
      ctx.fillStyle = `rgba(${k === 0 ? RGB.WHITE : RGB.SKY},${alpha * (1 - k / len) * (k === 0 ? 3 : 1)})`;
      ctx.fillText(((Math.floor(t * 6 + x + k * 7) * 2654435761) >>> 0) % 2 ? "1" : "0", x, y);
    }
  }
}

/* ---------------------------------------------------------------- scenes */

const SCENES: Record<SceneKey, (ctx: Ctx, W: number, H: number, t: number) => void> = {
  /** WELCOME: a lit circuit board, code rain and a pulsing core. */
  welcome(ctx, W, H, t) {
    base(ctx, W, H, COL.ink, COL.royalLight);
    dotGrid(ctx, W, H, 44, 0.07);
    codeRain(ctx, W, H, t, 0.2);
    circuit(ctx, W, H, t);
    const cx = W / 2, cy = H / 2;
    for (let k = 0; k < 3; k++) { // slow radar rings from the centre
      const u = fract(t * 0.28 + k / 3);
      ctx.strokeStyle = `rgba(${RGB.SKY},${(1 - u) * 0.35})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, u * Math.max(W, H) * 0.6, 0, 6.283); ctx.stroke();
    }
    const vg = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.2, cx, cy, Math.max(W, H) * 0.8);
    vg.addColorStop(0, `rgba(${RGB.INK},0)`); vg.addColorStop(1, `rgba(${RGB.INK},.7)`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  },

  /** HOME: a neural network drifting. */
  home(ctx, W, H, t) {
    base(ctx, W, H);
    drawNet(ctx, W, H, memo("net-home", W, H, () => makeNet(W, H, Math.round(Math.min(90, (W * H) / 16000)), 3)), t, Math.min(190, W / 5));
  },

  /** ABOUT: survey contours and map coordinates. */
  about(ctx, W, H, t) {
    base(ctx, W, H, COL.navy, COL.royal);
    const centres: [number, number, number][] = [[0.3, 0.4, 0], [0.74, 0.62, 2]];
    ctx.lineWidth = 1.4;
    centres.forEach(([fx, fy, ph]) => {
      for (let i = 1; i <= 14; i++) {
        const R = i * Math.min(W, H) * 0.052;
        ctx.strokeStyle = `rgba(${RGB.BLUE},${i % 4 === 0 ? 0.55 : 0.25})`;
        ctx.beginPath();
        for (let a = 0; a <= 6.4; a += 0.08) {
          const rr = R * (1 + 0.09 * Math.sin(a * 3 + t * 0.8 + ph + i * 0.2) + 0.05 * Math.sin(a * 5 - t * 1.1 + ph));
          const x = W * fx + Math.cos(a) * rr, y = H * fy + Math.sin(a) * rr * 0.8;
          a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });
    ctx.fillStyle = `rgba(${RGB.WHITE},.55)`; ctx.font = `600 13px ${MONO}`; ctx.textAlign = "left";
    ctx.fillText("15.7861° S   35.0058° E   ·   BLANTYRE", 28, H - 26);
    ctx.strokeStyle = `rgba(${RGB.GOLD},.8)`; ctx.lineWidth = 2; // survey crosshair
    const px = W * 0.5 + Math.sin(t) * 6, py = H * 0.5;
    ctx.beginPath(); ctx.moveTo(px - 16, py); ctx.lineTo(px + 16, py); ctx.moveTo(px, py - 16); ctx.lineTo(px, py + 16); ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, 9, 0, 6.283); ctx.stroke();
  },

  /** ACTIVITIES: terminal lines streaming past in alternate directions. */
  activities(ctx, W, H, t) {
    base(ctx, W, H, COL.ink, COL.royalDeep);
    const lines = ["$ git checkout -b feature/attendance-api", "$ docker compose up --build", "SELECT member, track FROM signups;", "const app = express(); app.listen(3000);", "$ npm run build && npm run test", "$ ssh deploy@lab-b14", "git commit -m \"ship it\"", "$ ping -c 4 10.0.14.1"];
    ctx.font = `600 ${Math.max(15, Math.round(H / 38))}px ${MONO}`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
    const rowH = Math.max(34, H / 15);
    for (let r = 0, y = rowH / 2; y < H + rowH; r++, y += rowH) {
      const text = lines[r % lines.length] + "     " + lines[(r + 3) % lines.length] + "     ";
      const w = ctx.measureText(text).width, dir = r % 2 ? 1 : -1;
      const off = ((t * (40 + (r % 4) * 18) * dir) % w + w) % w;
      ctx.fillStyle = `rgba(${r % 5 === 0 ? RGB.GOLD : RGB.BLUE},${r % 5 === 0 ? 0.55 : 0.32})`;
      for (let x = -off; x < W; x += w) ctx.fillText(text, x, y);
    }
    ctx.fillStyle = `rgba(${RGB.WHITE},${Math.sin(t * 8) > 0 ? 0.9 : 0.1})`; ctx.fillRect(W * 0.5 + 150, H * 0.5 - 18, 14, 34); // cursor
  },

  /** EVENTS: a month grid whose days light up in turn, with a sweeping clock hand. */
  events(ctx, W, H, t) {
    base(ctx, W, H, COL.navy, COL.royal);
    const cols = 7, rows = 5, pad = Math.max(24, W * 0.05);
    const cw = (W - pad * 2) / cols, ch = (H - pad * 2) / rows;
    const hot = Math.floor(t * 5) % (cols * rows);
    ctx.font = `700 ${Math.max(14, Math.min(cw, ch) * 0.28)}px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
    for (let i = 0; i < cols * rows; i++) {
      const x = pad + (i % cols) * cw, y = pad + Math.floor(i / cols) * ch;
      const on = i === hot, trail = (hot - i + cols * rows) % (cols * rows) < 4;
      ctx.fillStyle = on ? `rgba(${RGB.GOLD},.85)` : `rgba(${RGB.BLUE},${trail ? 0.22 : 0.07})`;
      ctx.fillRect(x + 4, y + 4, cw - 8, ch - 8);
      ctx.strokeStyle = `rgba(${RGB.BLUE},.35)`; ctx.lineWidth = 1; ctx.strokeRect(x + 4.5, y + 4.5, cw - 9, ch - 9);
      ctx.fillStyle = on ? COL.night : `rgba(${RGB.WHITE},.55)`; ctx.fillText(String(i + 1), x + 14, y + 12);
    }
    const R = Math.min(W, H) * 0.19, cx = W / 2, cy = H / 2; // clock
    ctx.fillStyle = `rgba(${RGB.NIGHT},.82)`; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fill();
    ctx.strokeStyle = `rgba(${RGB.GOLD},.9)`; ctx.lineWidth = 4; ctx.stroke();
    for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.84); ctx.lineTo(cx + Math.cos(a) * R * 0.94, cy + Math.sin(a) * R * 0.94); ctx.stroke(); }
    ctx.lineCap = "round"; ctx.strokeStyle = `rgba(${RGB.WHITE},.95)`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(t * 6 - 1.57) * R * 0.7, cy + Math.sin(t * 6 - 1.57) * R * 0.7); ctx.stroke();
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(t * 0.5 - 1.57) * R * 0.45, cy + Math.sin(t * 0.5 - 1.57) * R * 0.45); ctx.stroke();
  },

  /** NEWS: a press run. Text columns roll up, halftone dots, a ticker, a LIVE light. */
  news(ctx, W, H, t) {
    base(ctx, W, H, COL.navy, COL.royal, RGB.WHITE);
    ctx.fillStyle = `rgba(${RGB.WHITE},.1)`; // halftone
    for (let x = 10; x < W; x += 18) for (let y = 10; y < H; y += 18) {
      const k = Math.max(0, 1 - Math.hypot(x - W * 0.2, y - H * 0.25) / (Math.min(W, H) * 0.6));
      if (k > 0.05) { ctx.beginPath(); ctx.arc(x, y, 1 + k * 3.2, 0, 6.283); ctx.fill(); }
    }
    const cols = W < 700 ? 3 : 5, gap = 26, cw = (W - gap * (cols + 1)) / cols;
    const r = rng(5);
    for (let c = 0; c < cols; c++) {
      const x = gap + c * (cw + gap), speed = 45 + c * 17;
      const off = (t * speed) % 260;
      ctx.fillStyle = `rgba(${RGB.BLUE},.34)`;
      for (let y = -260 + off, row = 0; y < H; row++) {
        const hh = 10 + ((row * 7 + c * 3) % 3) * 2;
        ctx.fillRect(x, y, cw * (0.55 + r() * 0.0 + ((row * 31 + c * 17) % 40) / 100), hh); // headline bar
        for (let l = 0; l < 6; l++) ctx.fillRect(x, y + 22 + l * 11, l === 5 ? cw * 0.45 : cw * (0.9 + (((l + c) * 13) % 10) / 100), 4);
        y += 22 + 6 * 11 + 26;
      }
    }
    const bandY = H * 0.5 + Math.max(110, H * 0.17), bandH = Math.max(46, H * 0.07); // breaking-news ticker
    ctx.fillStyle = `rgba(${RGB.GOLD},.95)`; ctx.fillRect(0, bandY, W, bandH);
    ctx.fillStyle = COL.night; ctx.font = `800 ${bandH * 0.5}px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    const msg = "LATEST ■ COSISS NEWS ■ WORKSHOPS ■ HACKATHONS ■ MEMBER STORIES ■ ", mw = ctx.measureText(msg).width;
    for (let x = -((t * 120) % mw); x < W; x += mw) ctx.fillText(msg, x, bandY + bandH / 2);
    ctx.fillStyle = `rgba(${RGB.WHITE},${0.5 + 0.5 * Math.sin(t * 6)})`; // LIVE dot
    ctx.beginPath(); ctx.arc(34, 38, 7, 0, 6.283); ctx.fill();
    ctx.fillStyle = `rgba(${RGB.WHITE},.9)`; ctx.font = `800 15px ${MONO}`; ctx.fillText("LIVE", 52, 38);
  },

  /** RECOGNITION: a sunburst turning behind rising stars. */
  recognition(ctx, W, H, t) {
    base(ctx, W, H, COL.navy, COL.royal, RGB.GOLD);
    const cx = W / 2, cy = H * 0.52, R = Math.hypot(W, H);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.283 + t * 0.12;
      ctx.fillStyle = `rgba(${RGB.GOLD},${i % 2 ? 0.0 : 0.13})`;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a, a + 6.283 / 36); ctx.closePath(); ctx.fill();
    }
    const r = rng(9);
    for (let i = 0; i < 46; i++) {
      const x = r() * W, sp = 30 + r() * 90, sz = 5 + r() * 14, ph = r() * 1000;
      const y = H + 30 - ((t * sp + ph) % (H + 60));
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
      ctx.fillStyle = `rgba(${i % 3 ? RGB.GOLD : RGB.WHITE},${tw * 0.9})`;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) { const rr = k % 2 ? sz * 0.45 : sz, a = (k / 10) * 6.283 - 1.57 + t * 0.4; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = `rgba(${RGB.GOLD},.55)`; ctx.lineWidth = 3; // laurel ring
    ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * 0.3, 0, 6.283); ctx.stroke();
    ctx.setLineDash([2, 14]); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * 0.34, t, t + 6.283); ctx.stroke(); ctx.setLineDash([]);
  },

  /** PARTNERS: two networks reach across and link up. */
  partners(ctx, W, H, t) {
    base(ctx, W, H);
    const nodes = memo("net-partners", W, H, () => makeNet(W, H, Math.round(Math.min(70, (W * H) / 20000)), 21, true));
    const grow = Math.min(1, 0.35 + (t % 4) / 3);
    drawNet(ctx, W, H, nodes, t * 0.2, Math.min(150, W / 6), true, grow);
    ctx.strokeStyle = `rgba(${RGB.GOLD},.7)`; ctx.lineWidth = 2; ctx.setLineDash([8, 10]); ctx.lineDashOffset = -t * 40;
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
  },

  /** CONNECT: radio rings and chat bubbles typing. */
  connect(ctx, W, H, t) {
    base(ctx, W, H, COL.navy, COL.royal);
    const cx = W / 2, cy = H * 0.5;
    for (let k = 0; k < 6; k++) {
      const u = fract(t * 0.3 + k / 6);
      ctx.strokeStyle = `rgba(${RGB.SKY},${(1 - u) * 0.5})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, u * Math.max(W, H) * 0.7, 0, 6.283); ctx.stroke();
    }
    const r = rng(2);
    for (let i = 0; i < 9; i++) {
      const bw = 120 + r() * 120, bh = 46, left = i % 2 === 0, sp = 28 + r() * 40, ph = r() * 900;
      const y = H + 60 - ((t * sp + ph) % (H + 140)), x = (left ? 0.08 : 0.92) * W + (left ? 1 : -1) * r() * W * 0.18 - (left ? 0 : bw);
      ctx.fillStyle = left ? `rgba(${RGB.WHITE},.14)` : `rgba(${RGB.GOLD},.55)`;
      ctx.beginPath(); ctx.roundRect(x, y, bw, bh, 18); ctx.fill();
      ctx.fillStyle = left ? `rgba(${RGB.WHITE},.75)` : COL.night;
      for (let d = 0; d < 3; d++) { ctx.beginPath(); ctx.arc(x + 28 + d * 18, y + bh / 2 + Math.sin(t * 6 + d) * 3, 4, 0, 6.283); ctx.fill(); }
    }
  },

  /** CONTACT: ping replies scrolling by, and envelopes floating up. */
  contact(ctx, W, H, t) {
    base(ctx, W, H, COL.ink, COL.royalDeep);
    ctx.font = `600 ${Math.max(14, Math.round(H / 44))}px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    const rowH = Math.max(30, H / 18);
    for (let r = 0, y = rowH; y < H; r++, y += rowH) {
      const n = Math.floor(t * 3 - r * 0.6);
      if (n < 0) continue;
      ctx.fillStyle = `rgba(${RGB.BLUE},${0.18 + 0.25 * Math.max(0, 1 - (n % 20) / 20)})`;
      ctx.fillText(`64 bytes from cosiss.mubas.ac.mw: icmp_seq=${n} ttl=57 time=${(11 + ((n * 7) % 9)).toFixed(1)} ms`, 24 + (r % 3) * 30, y);
    }
    const r = rng(4);
    for (let i = 0; i < 12; i++) {
      const x = r() * W, sp = 30 + r() * 60, ph = r() * 1000, s = 20 + r() * 22, y = H + 40 - ((t * sp + ph) % (H + 90));
      ctx.strokeStyle = `rgba(${i % 3 ? RGB.WHITE : RGB.GOLD},.7)`; ctx.lineWidth = 2.2; ctx.lineJoin = "round";
      ctx.strokeRect(x, y, s * 1.5, s); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * 0.75, y + s * 0.58); ctx.lineTo(x + s * 1.5, y); ctx.stroke();
    }
    for (let k = 0; k < 3; k++) { const u = fract(t * 0.35 + k / 3); ctx.strokeStyle = `rgba(${RGB.SKY},${(1 - u) * 0.4})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, H / 2, u * Math.min(W, H) * 0.6, 0, 6.283); ctx.stroke(); }
  },

  credits(ctx, W, H, t) {
    base(ctx, W, H);
    dotGrid(ctx, W, H, 40, 0.1);
    drawNet(ctx, W, H, memo("net-credits", W, H, () => makeNet(W, H, 40, 8)), t, 160);
  },
};

/** Draws the scene for `key` over the whole canvas (call it with the water as the clip). `t` is seconds. */
export function drawScene(key: SceneKey, ctx: Ctx, W: number, H: number, t: number) {
  ctx.save();
  SCENES[key](ctx, W, H, t);
  ctx.restore();
}
