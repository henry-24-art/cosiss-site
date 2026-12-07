"use client";

/**
 * CosissIntro.tsx : a short cartoon intro for the CoSISS welcome page.
 *
 * THE STORY (seconds, edit them in STORY below)
 *   0.0  A cartoon student walks in      1.4  Waves ("Hi!")
 *   2.4  Walks to the desk and sits      3.8  > init CoSISS_ is typed above their head
 *   4.8  Logo and tech symbols hover     6.0  They spiral together
 *   7.0  Explosion into the logo, welcome message and "Explore CoSISS" button
 *   Explore: objects, logo and titles fly at the viewer, then onEnter is called.
 *
 * "Skip intro" jumps to the explosion. Reduced motion shows the finished logo at once.
 *
 * USAGE
 *   <CosissIntro onEnter={() => router.push("/home")} oncePerVisit />
 */

import { useEffect, useRef, useState } from "react";

/* ===========================================================================
 * 1. CONSTANTS AND HELPERS
 * ========================================================================= */

const COLORS = {
  navy: "#0b1a3a",
  blue: "#25468c",
  blueDeep: "#10316b",
  white: "#f4f6fb",
  gold: "#d4a62a",
  plate: "#ffffff",
};

/** SVG coordinate space shared by the cartoon and the logo, so the symbols land exactly on the logo. */
const VB = { x: 60, y: 30, w: 480, h: 520 };
const LOGO = { cx: 300, cy: 270, discRadius: 135 };

/** When each part of the story starts, in seconds. */
const STORY = {
  stop: 1.4, // first walk ends
  toDesk: 2.4, // waving ends, walks to the desk
  arrive: 3.2, // at the desk, starts sitting
  type: 3.6, // seated, typing begins
  word: 3.8, // the technical line is typed above the head
  symbols: 4.8, // symbols rise and hover
  combine: 6.0, // symbols spiral into the centre
};
const TIMELINE = { buildAt: 7.0 }; // THE EXPLOSION
const BUILD = { quadStagger: 0.06, iconLag: 0.12, rings: 0.45, word: 0.75, cta: 0.9 };

/** The technical line written above the student. */
const COMMAND = "> init CoSISS";

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace';

const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

/* ===========================================================================
 * 2. THE CARTOON: student, desk, typed line and hovering symbols
 * ========================================================================= */

const INK = "#0b1a3a";
const SKIN = "#9a6240";
const FLOOR = 505;

/** A limb drawn as a thick rounded line with a dark outline (cartoon look). */
function Limb({ d, color, width }: { d: string; color: string; width: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={width + 6} />
      <path d={d} stroke={color} strokeWidth={width} />
    </g>
  );
}

/** The four symbols from the logo, each drawn around (0, 0). */
const LOGO_SYMBOLS = [
  <path key="code" d="M-11 -12 L-24 0 L-11 12 M11 -12 L24 0 L11 12 M5 -16 L-5 16" fill="none" stroke={COLORS.navy} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />,
  <path key="monitor" d="M-22 -17 H22 V11 H-22 Z M0 11 V20 M-11 20 H11" fill="none" stroke={COLORS.gold} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />,
  <g key="network" stroke={COLORS.blue} strokeWidth={3.5} fill={COLORS.white}>
    <path d="M-17 11 L0 -16 L19 2 L3 18 Z" fill="none" />
    <circle cx={-17} cy={11} r={5.5} /><circle cx={0} cy={-16} r={5.5} /><circle cx={19} cy={2} r={5.5} /><circle cx={3} cy={18} r={5.5} />
  </g>,
  <path key="cloud" d="M-18 14 C-32 14 -32 -8 -15 -9 C-12 -27 15 -29 19 -8 C35 -11 36 14 18 14 Z" fill={COLORS.gold} stroke={INK} strokeWidth={2} />,
];

const EXTRA_SYMBOLS = ["{ }", "=>", "&&", "01", "#", "\u03BB", "\u2211", "$_", "//", "!=", "[ ]", "10"];

/** Position of one hovering symbol: rises from the laptop, orbits, then spirals into the logo centre. */
function flight(t: number, index: number, total: number, rx: number, ry: number, speed: number) {
  const born = STORY.symbols + index * (0.5 / total);
  const out = smooth(born, born + 0.5, t);
  const pull = smooth(STORY.combine, TIMELINE.buildAt, t);
  const a = (index / total) * Math.PI * 2 + (t - STORY.symbols) * speed + pull * pull * 5;
  const ox = LOGO.cx + Math.cos(a) * rx * (1 - pull);
  const oy = LOGO.cy - 15 + (Math.sin(a) * ry + Math.sin(t * 3 + index) * 7) * (1 - pull) + 15 * pull;
  return { x: lerp(300, ox, out), y: lerp(385, oy, out), out, pull };
}

function StudentScene({ clock }: { clock: () => number }) {
  const [t, setT] = useState(0);
  const clockRef = useRef(clock);
  clockRef.current = clock;

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const now = clockRef.current();
      setT(now);
      if (now < TIMELINE.buildAt + 0.5) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (t >= TIMELINE.buildAt + 0.45) return null;

  /* ---- Where the student is ---- */
  const first = smooth(0, STORY.stop, t);
  const second = smooth(STORY.toDesk, STORY.arrive, t);
  const x = t < STORY.toDesk ? lerp(-330, 130, t < STORY.stop ? Math.min(1, t / STORY.stop) * 0.5 + first * 0.5 : 1) : lerp(130, 300, second);
  const walking = t < STORY.stop || (t > STORY.toDesk && t < STORY.arrive);
  const sit = smooth(STORY.arrive, STORY.type, t);
  const phase = t * 9;
  const bob = walking ? -Math.abs(Math.sin(phase)) * 8 : Math.sin(t * 2.4) * 1.5;
  const y = bob + sit * 48; // the whole upper body drops into the chair
  const swing = walking ? Math.sin(phase) : 0;

  /* ---- Arms ---- */
  const wave = smooth(STORY.stop, STORY.stop + 0.3, t) * (1 - smooth(STORY.toDesk - 0.3, STORY.toDesk, t));
  const flap = Math.sin(t * 13) * 16;
  const tap = (k: number) => (t > STORY.type && t < STORY.symbols + 0.3 ? Math.sin(t * 22 + k) * 5 : 0);
  const typing = sit;
  // each hand is [x, y] relative to the body centre
  const left = [lerp(-50 - swing * 22, -30, typing), lerp(372, 354 + tap(0), typing)];
  const right = [
    lerp(lerp(50 + swing * 22, 82 + flap, wave), 30, typing),
    lerp(lerp(372, 222, wave), 354 + tap(2), typing),
  ];
  const leftElbow = [lerp(-48 - swing * 8, -66, typing), lerp(332, 342, typing)];
  const rightElbow = [lerp(lerp(48 + swing * 8, 78, wave), 66, typing), lerp(lerp(332, 292, wave), 342, typing)];

  const wonder = t > STORY.symbols + 0.3; // looks up, amazed
  const blink = t % 2.7 > 2.58;
  const chars = Math.floor(Math.max(0, t - STORY.word) * 13);
  const typed = COMMAND.slice(0, chars);
  const sceneFade = 1 - smooth(STORY.combine + 0.5, TIMELINE.buildAt, t);
  const wordFade = smooth(STORY.word - 0.2, STORY.word, t) * (1 - smooth(STORY.combine, STORY.combine + 0.5, t));
  const hi = wave;
  const deskIn = smooth(0.2, 1, t);

  return (
    <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="pointer-events-none absolute inset-0 h-full w-full" style={{ overflow: "visible" }} aria-hidden="true">
      <g opacity={sceneFade}>
        {/* floor shadow and chair */}
        <ellipse cx={300} cy={FLOOR} rx={230} ry={12} fill={INK} opacity={0.08 * deskIn} />
        <g opacity={deskIn}>
          <rect x={240} y={282} width={120} height={150} rx={26} fill="#c9d5ee" stroke={INK} strokeWidth={4} />
          <path d={`M300 432 V490 M262 ${FLOOR - 4} L300 488 L338 ${FLOOR - 4}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>

        {/* ---------- the student ---------- */}
        <g transform={`translate(${x} 0)`}>
          {/* legs: swing while walking, tucked behind the desk once seated */}
          <Limb d={`M-17 ${388 + y} L${-19 + swing * 24} ${440 + y * 0.5} L${-20 + swing * 40} ${FLOOR - 10 - Math.max(0, Math.cos(phase)) * (walking ? 18 : 0)}`} color={COLORS.blueDeep} width={19} />
          <Limb d={`M17 ${388 + y} L${19 - swing * 24} ${440 + y * 0.5} L${20 - swing * 40} ${FLOOR - 10 - Math.max(0, -Math.cos(phase)) * (walking ? 18 : 0)}`} color={COLORS.blueDeep} width={19} />
          <ellipse cx={-17 + swing * 40} cy={FLOOR - 6 - Math.max(0, Math.cos(phase)) * (walking ? 18 : 0)} rx={20} ry={10} fill={COLORS.gold} stroke={INK} strokeWidth={4} />
          <ellipse cx={23 - swing * 40} cy={FLOOR - 6 - Math.max(0, -Math.cos(phase)) * (walking ? 18 : 0)} rx={20} ry={10} fill={COLORS.gold} stroke={INK} strokeWidth={4} />

          <g transform={`translate(0 ${y})`}>
            {/* hoodie */}
            <path d="M-44 394 L-40 315 C-36 288 -20 280 0 280 C20 280 36 288 40 315 L44 394 Z" fill="#2f5aa8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M-17 283 Q0 304 17 283 M-8 296 V320 M8 296 V320" fill="none" stroke={COLORS.white} strokeWidth={3.5} strokeLinecap="round" />
            <text x={0} y={352} textAnchor="middle" fontFamily={MONO} fontSize={20} fontWeight={700} fill={COLORS.gold}>{"</>"}</text>

            {/* head */}
            <g transform={`rotate(${walking ? swing * 2 : wave * 6 - (wonder ? 5 : 0)} 0 278)`}>
              <circle cx={-46} cy={232} r={10} fill={SKIN} stroke={INK} strokeWidth={4} />
              <circle cx={46} cy={232} r={10} fill={SKIN} stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={228} r={48} fill={SKIN} stroke={INK} strokeWidth={4} />
              <path d="M-48 225 C-56 170 -20 164 4 168 C38 164 58 190 48 224 C40 200 28 196 14 198 C-6 204 -28 194 -36 202 C-43 208 -46 216 -48 225 Z" fill="#17121a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              {/* headphones */}
              <path d="M-52 226 C-58 148 58 148 52 226" fill="none" stroke={COLORS.gold} strokeWidth={7} strokeLinecap="round" />
              <rect x={-60} y={216} width={14} height={32} rx={7} fill={COLORS.gold} stroke={INK} strokeWidth={3} />
              <rect x={46} y={216} width={14} height={32} rx={7} fill={COLORS.gold} stroke={INK} strokeWidth={3} />
              {/* face */}
              {[-17, 17].map((ex) => (
                <g key={ex}>
                  <ellipse cx={ex} cy={228} rx={9} ry={blink ? 1.5 : 11} fill="#fff" stroke={INK} strokeWidth={2.5} />
                  {!blink && <circle cx={ex + (walking ? 3 : 0)} cy={wonder ? 223 : typing > 0.5 ? 233 : 229} r={4.5} fill={INK} />}
                  <path d={`M${ex - 9} ${wonder ? 208 : 213} q9 -5 18 0`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
                </g>
              ))}
              {wonder ? (
                <ellipse cx={0} cy={256} rx={8} ry={10} fill="#5a1f24" stroke={INK} strokeWidth={3} />
              ) : (
                <path d={wave > 0.4 ? "M-16 249 Q0 275 16 249 Z" : "M-13 253 Q0 264 13 253"} fill={wave > 0.4 ? "#fff" : "none"} stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
              )}
            </g>

            {/* arms */}
            <Limb d={`M-33 303 L${leftElbow[0]} ${leftElbow[1]} L${left[0]} ${left[1]}`} color="#2f5aa8" width={17} />
            <Limb d={`M33 303 L${rightElbow[0]} ${rightElbow[1]} L${right[0]} ${right[1]}`} color="#2f5aa8" width={17} />
            <circle cx={left[0]} cy={left[1]} r={11} fill={SKIN} stroke={INK} strokeWidth={3.5} />
            <circle cx={right[0]} cy={right[1]} r={11} fill={SKIN} stroke={INK} strokeWidth={3.5} />
          </g>

          {/* speech bubble while waving */}
          <g opacity={hi} transform={`translate(-12 124) scale(${0.6 + 0.4 * hi})`}>
            <path d="M-38 -30 H38 Q52 -30 52 -16 V12 Q52 26 38 26 H30 L38 46 L12 26 H-38 Q-52 26 -52 12 V-16 Q-52 -30 -38 -30 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <text x={0} y={7} textAnchor="middle" fontSize={27} fontWeight={800} fill={INK} fontFamily="system-ui, sans-serif">Hi!</text>
          </g>
        </g>

        {/* ---------- desk and laptop (in front of the student) ---------- */}
        <g opacity={deskIn} transform={`translate(0 ${(1 - deskIn) * 30})`}>
          <path d={`M204 424 V${FLOOR} M396 424 V${FLOOR}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <rect x={172} y={408} width={256} height={20} rx={8} fill="#c98b4a" stroke={INK} strokeWidth={4} />
          {/* screen glow on the student while typing */}
          <ellipse cx={300} cy={358} rx={80} ry={30} fill="#7fb2ff" opacity={smooth(STORY.type, STORY.word, t) * (0.2 + Math.sin(t * 9) * 0.04)} />
          <path d="M248 406 L254 354 Q255 348 261 348 H339 Q345 348 346 354 L352 406 Z" fill="#dfe6f5" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={300} cy={377} r={10} fill={COLORS.gold} stroke={INK} strokeWidth={2.5} />
          {/* mug */}
          <path d="M378 382 H402 V406 H378 Z M402 387 Q415 394 402 401" fill={COLORS.white} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M385 374 q${Math.sin(t * 3) * 6} -8 0 -16 M395 374 q${Math.cos(t * 3) * 6} -8 0 -16`} fill="none" stroke={COLORS.blue} strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
        </g>
      </g>

      {/* ---------- the technical line above the student ---------- */}
      <g opacity={wordFade}>
        <rect x={165} y={92} width={270} height={54} rx={12} fill={INK} stroke={COLORS.gold} strokeWidth={3} />
        <text x={188} y={127} fontFamily={MONO} fontSize={24} fontWeight={700} fill="#fff" textLength={typed.length * 15.6 || undefined} lengthAdjust="spacingAndGlyphs">{typed}</text>
        <rect x={190 + typed.length * 15.6} y={106} width={11} height={27} fill={COLORS.gold} opacity={t % 0.7 < 0.45 ? 1 : 0} />
      </g>

      {/* ---------- hovering symbols ---------- */}
      {t > STORY.symbols && (
        <g>
          {EXTRA_SYMBOLS.map((s, i) => {
            const p = flight(t, i, EXTRA_SYMBOLS.length, 285, 235, -0.45);
            return (
              <text key={s} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fontFamily={MONO} fontWeight={700} fontSize={22 * (1 - 0.6 * p.pull)} fill={i % 3 === 0 ? "#b08414" : "#1f4e9c"} opacity={p.out * 0.8}>{s}</text>
            );
          })}
          {LOGO_SYMBOLS.map((symbol, i) => {
            const p = flight(t, i, 4, 190, 165, 0.8);
            const s = p.out * (1.15 - 0.65 * p.pull);
            return (
              <g key={i} transform={`translate(${p.x} ${p.y}) scale(${s})`}>
                <circle r={42} fill={i === 3 ? "#10316b" : "#fff"} stroke={COLORS.gold} strokeWidth={3} />
                {symbol}
              </g>
            );
          })}
          <circle cx={LOGO.cx} cy={LOGO.cy} r={smooth(STORY.combine + 0.3, TIMELINE.buildAt, t) * 55} fill="#ffe9a8" opacity={0.85 * (1 - smooth(TIMELINE.buildAt, TIMELINE.buildAt + 0.4, t))} />
        </g>
      )}
    </svg>
  );
}

/* ===========================================================================
 * 4b. TECH SCENE: the background that appears after the logo.
 *     3D wireframes (real rotation + perspective) of: computers, servers, cryptography
 *     (padlock, key, SHA/AES labels) and neural links, plus a CPU, globe and database.
 *     They turn slowly and bob. On Explore, each one is THROWN at the viewer: it flies out
 *     from the logo and grows as if it were coming through the screen.
 * ========================================================================= */

/** Launch timings in seconds, counted from the Explore click. */
const LAUNCH = { spread: 0.7, life: 1.1, logoAt: 1.0, fadeAt: 1.6, total: 2.4 };

type Seg = [number, number, number, number, number, number];
const seg = (a: number[], b: number[]): Seg => [a[0], a[1], a[2], b[0], b[1], b[2]];
/** Shifts a wireframe by (dx, dy, dz). */
const move = (shape: Seg[], dx: number, dy: number, dz: number): Seg[] =>
  shape.map((q) => [q[0] + dx, q[1] + dy, q[2] + dz, q[3] + dx, q[4] + dy, q[5] + dz] as Seg);
/** Box wireframe with half-sizes sx, sy, sz. */
const box = (sx: number, sy: number, sz: number): Seg[] => {
  const v: number[][] = [];
  for (let k = 0; k < 8; k++) v.push([k & 1 ? sx : -sx, k & 2 ? sy : -sy, k & 4 ? sz : -sz]);
  const e: Seg[] = [];
  for (let k = 0; k < 8; k++) for (const b of [1, 2, 4]) if (!(k & b)) e.push(seg(v[k], v[k | b]));
  return e;
};
/** Circle (or arc from a0 to a1) in plane xz, xy or yz, offset o along the third axis. */
const ring = (plane: "xz" | "xy" | "yz", r: number, o: number, n = 20, a0 = 0, a1 = Math.PI * 2): Seg[] => {
  const f = (t: number) => (plane === "xz" ? [Math.cos(t) * r, o, Math.sin(t) * r] : plane === "xy" ? [Math.cos(t) * r, Math.sin(t) * r, o] : [o, Math.cos(t) * r, Math.sin(t) * r]);
  return Array.from({ length: n }, (_, i) => seg(f(a0 + ((a1 - a0) * i) / n), f(a0 + ((a1 - a0) * (i + 1)) / n)));
};

// --- the shapes (units: roughly -1..1) ---
const MONITOR: Seg[] = [...box(1.1, 0.7, 0.08), seg([0, 0.7, 0], [0, 1.1, 0]), seg([-0.5, 1.1, 0], [0.5, 1.1, 0])];
const SERVER: Seg[] = [0, 1, 2, 3].flatMap((i) => [...move(box(0.8, 0.17, 0.5), 0, -0.8 + i * 0.53, 0), seg([-0.6, -0.8 + i * 0.53, 0.5], [-0.35, -0.8 + i * 0.53, 0.5])]); // 4 rack units + LED
const PADLOCK: Seg[] = [...move(box(0.7, 0.5, 0.3), 0, 0.4, 0), ...ring("xy", 0.45, 0, 12, Math.PI, Math.PI * 2).map((q) => [q[0], q[1] - 0.05, q[2], q[3], q[4] - 0.05, q[5]] as Seg)];
const KEY: Seg[] = [...ring("xy", 0.35, 0, 14).map((q) => [q[0] - 0.55, q[1], q[2], q[3] - 0.55, q[4], q[5]] as Seg), seg([-0.2, 0, 0], [0.95, 0, 0]), seg([0.65, 0, 0], [0.65, 0.3, 0]), seg([0.9, 0, 0], [0.9, 0.3, 0])];
const NEURAL: Seg[] = (() => { // 3 layers x 3 nodes, every node linked to the next layer: a "neural link"
  const L = [-0.8, 0, 0.8].map((x) => [-0.7, 0, 0.7].map((y) => [x, y, y * 0.7]));
  const e: Seg[] = [];
  for (let l = 0; l < 2; l++) for (const a of L[l]) for (const b of L[l + 1]) e.push(seg(a, b));
  for (const l of L) for (const n of l) e.push(...move(box(0.09, 0.09, 0.09), n[0], n[1], n[2]));
  return e;
})();
const CHIP: Seg[] = [...box(1, 1, 0.2), ...box(0.5, 0.5, 0.3), ...[-0.6, 0, 0.6].flatMap((p) => [seg([p, 1, 0], [p, 1.4, 0]), seg([p, -1, 0], [p, -1.4, 0]), seg([1, p, 0], [1.4, p, 0]), seg([-1, p, 0], [-1.4, p, 0])])];
const GLOBE: Seg[] = [...ring("xz", 1, 0), ...ring("xy", 1, 0), ...ring("yz", 1, 0), ...ring("xz", 0.71, 0.7), ...ring("xz", 0.71, -0.7)];
const DATABASE: Seg[] = [...ring("xz", 0.8, -0.9), ...ring("xz", 0.8, 0), ...ring("xz", 0.8, 0.9), ...[[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].map(([x, z]) => seg([x, -0.9, z], [x, 0.9, z]))];

/** Flat outline through the given [x, y] points. */
const line = (...pts: [number, number][]): Seg[] => pts.slice(1).map((p, i) => seg([pts[i][0], pts[i][1], 0], [p[0], p[1], 0]));
const LAPTOP: Seg[] = [...move(box(0.85, 0.55, 0.04), 0, -0.25, -0.45), ...move(box(1, 0.05, 0.5), 0, 0.35, 0.05)];
const PHONE: Seg[] = [...box(0.5, 0.95, 0.08), ...line([-0.18, 0.78], [0.18, 0.78]), ...line([-0.38, -0.7], [0.38, -0.7], [0.38, 0.62], [-0.38, 0.62], [-0.38, -0.7])];
const WIFI: Seg[] = [...[0.45, 0.8, 1.15].flatMap((r) => ring("xy", r, 0, 12, Math.PI * 1.25, Math.PI * 1.75)), ...ring("xy", 0.09, 0, 8)].map((q) => [q[0], q[1] + 0.5, q[2], q[3], q[4] + 0.5, q[5]] as Seg);
const ROUTER: Seg[] = [...move(box(1, 0.25, 0.5), 0, 0.5, 0), ...line([-0.7, 0.25], [-0.9, -0.8]), ...line([0.7, 0.25], [0.9, -0.8]), ...[-0.4, 0, 0.4].flatMap((x) => move(box(0.06, 0.06, 0.02), x, 0.5, 0.52))];
const CLOUD: Seg[] = line([-0.8, 0.45], [-1.1, 0.15], [-0.95, -0.2], [-0.55, -0.25], [-0.35, -0.6], [0.1, -0.7], [0.45, -0.45], [0.55, -0.2], [0.95, -0.15], [1.1, 0.15], [0.85, 0.45], [-0.8, 0.45]).flatMap((q) => [q, ...move([q], 0, 0, 0.3), seg([q[0], q[1], 0], [q[0], q[1], 0.3])]);
const GEAR: Seg[] = [...ring("xy", 0.7, 0), ...ring("xy", 0.28, 0, 12), ...Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4).flatMap((a) => line([Math.cos(a) * 0.7, Math.sin(a) * 0.7], [Math.cos(a) * 1.05, Math.sin(a) * 1.05]))];

const SCENE_SHAPES: Seg[][] = [LAPTOP, SERVER, PHONE, NEURAL, WIFI, MONITOR, CLOUD, PADLOCK, ROUTER, CHIP, GEAR, GLOBE, KEY, DATABASE];
const CRYPTO_LABELS = ["</>", "SHA-256", "{ }", "AES", "01", "RSA", "=>", "0x9F3A", "&&", "#", "\u03BB", "$_"]; // flat 3D-spinning text items

/** Rotates a point around X then Y (radians). */
const rot = (x: number, y: number, z: number, ax: number, ay: number): [number, number, number] => {
  const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = -x * Math.sin(ay) + z * Math.cos(ay);
  return [x1, y * Math.cos(ax) - z1 * Math.sin(ax), y * Math.sin(ax) + z1 * Math.cos(ax)];
};

type SceneItem = { shape: Seg[] | null; label: string; x: number; y: number; size: number; ax: number; ay: number; vax: number; vay: number; col: string; ph: number; d: number };

function TechScene({ show, launch, origin, reduced }: { show: boolean; launch: boolean; origin: React.MutableRefObject<{ x: number; y: number }>; reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const launchAt = useRef<number | null>(null);
  useEffect(() => { if (launch && launchAt.current === null) launchAt.current = performance.now(); }, [launch]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let w = 0, h = 0, raf = 0, items: SceneItem[] = [];

    /** Scatters the objects around the logo (never on top of it) and sizes the canvas. */
    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const unit = Math.min(Math.min(h * 0.66, 680) / VB.h, (w * 0.96) / VB.w); // same sizing as the logo button
      const keepOut = 225 * unit + 36; // radius around the logo that stays empty
      const scale = Math.max(0.7, Math.min(1.2, Math.min(w, h) / 800));
      const lowEnd = (navigator.hardwareConcurrency || 8) <= 4; // fewer 3D objects on weak phones
      const want = lowEnd ? (w < 700 ? 10 : 18) : (w < 700 ? 18 : 32);
      items = [];
      for (let tries = 0; items.length < want && tries < 3000; tries++) {
        const x = rand(0.06, 0.94) * w, y = rand(0.08, 0.92) * h;
        if (Math.hypot(x - w / 2, y - (h / 2 - 40)) < keepOut + 40 * scale) continue;
        if (Math.abs(x - w / 2) < 210 && (y < 120 || y > h * 0.73)) continue; // keep the titles, tagline and button clear
        if (items.some((o) => Math.hypot(o.x - x, o.y - y) < (w < 700 ? 70 : 100) * scale)) continue;
        const i = items.length;
        const label = i % 3 === 2 ? CRYPTO_LABELS[Math.floor(i / 3) % CRYPTO_LABELS.length] : "";
        items.push({
          shape: label ? null : SCENE_SHAPES[(i - Math.floor((i + 1) / 3)) % SCENE_SHAPES.length], label, x, y,
          size: rand(22, 38) * scale * (w < 700 ? 0.8 : 1) * (i % 4 === 0 ? 1.25 : 1), ax: rand(0, 6), ay: rand(0, 6), vax: rand(-0.5, 0.5), vay: rand(-0.7, 0.7),
          col: i % 4 === 0 ? "176,132,20" : i % 2 ? "31,78,156" : "11,31,75", ph: rand(0, 6), d: (i / want) * LAUNCH.spread,
        });
      }
    };
    layout();
    window.addEventListener("resize", layout);

    const start = performance.now();
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      const lt = launchAt.current === null ? -1 : (now - launchAt.current) / 1000; // seconds since Explore
      const ox = origin.current.x || w / 2, oy = origin.current.y || h / 2;
      for (const it of items) {
        let x = it.x, y = it.y + Math.sin(t * 0.8 + it.ph) * 6, k = 1, a = 0.85, spin = 0;
        if (lt >= 0) { // THROWN AT THE VIEWER: fly out from the logo, grow (perspective), spin faster, fade at the end
          const u = Math.min(1, Math.max(0, (lt - it.d) / LAUNCH.life));
          k = 600 / (600 - u * u * 540);
          x = ox + (x - ox) * k * (1 + u); y = oy + (y - oy) * k * (1 + u);
          a = 0.85 * (1 - smooth(0.75, 1, u)); spin = u * 9;
        }
        if (a < 0.01) continue;
        const size = it.size * k, ax = it.ax + it.vax * t + spin * 0.4, ay = it.ay + it.vay * t + spin;
        if (it.shape) {
          ctx.lineWidth = Math.max(1.2, size * 0.04);
          for (const q of it.shape) {
            const p1 = rot(q[0], q[1], q[2], ax, ay), p2 = rot(q[3], q[4], q[5], ax, ay);
            ctx.strokeStyle = `rgba(${it.col},${a * (0.35 + 0.65 * ((p1[2] + p2[2]) / 4 + 0.5))})`; // far edges dimmer = depth
            ctx.beginPath(); ctx.moveTo(x + p1[0] * size, y + p1[1] * size); ctx.lineTo(x + p2[0] * size, y + p2[1] * size); ctx.stroke();
          }
        } else { // crypto label: 4 stacked copies = extruded text, squashed by cos(ay) so it spins like a coin
          ctx.save();
          const turn = Math.sin(ay) * 0.75; // sways side to side, so the text never reads backwards
          ctx.translate(x, y); ctx.scale(Math.cos(turn), 1);
          ctx.font = `700 ${Math.max(15, size * 0.85)}px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          const side = Math.sign(turn) || 1;
          for (let l = 3; l >= 0; l--) {
            ctx.fillStyle = l === 0 ? `rgba(11,31,75,${a})` : `rgba(212,166,42,${a * 0.9})`; // navy text, gold extrusion
            ctx.fillText(it.label, l * size * 0.05 * side, -l * size * 0.035);
          }
          ctx.restore();
        }
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", layout); };
  }, [reduced, origin]);

  return (
    <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${launch ? "z-20" : "z-0"}`}
      style={{ opacity: show ? 1 : 0, transition: "opacity 1.2s ease .5s" }} />
  );
}

/* ===========================================================================
 * 5. THE COMPONENT
 * ========================================================================= */

type CosissIntroProps = {
  /** Called when the visitor clicks the logo, or after `autoAdvanceMs`. */
  onEnter?: () => void;
  /** Optional: call `onEnter` this many ms after the chevron appears. */
  autoAdvanceMs?: number;
  /** Skip the intro (call `onEnter` at once) if it was already seen in this browser tab. */
  oncePerVisit?: boolean;
};

const SEEN_KEY = "cosiss-intro-seen";

/** Sets the per-element start delay used by the CSS animations (see section 7). */
const at = (seconds: number, extra: React.CSSProperties = {}) =>
  ({ "--d": `${seconds}s`, ...extra }) as React.CSSProperties;

export default function CosissIntro({ onEnter, autoAdvanceMs, oncePerVisit }: CosissIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLButtonElement>(null);
  const tiltRef = useRef<HTMLSpanElement>(null);

  // `building` turns on the logo-build animations; `reduced` shows the finished logo with no motion.
  const [building, setBuilding] = useState(false);
  const [reduced, setReduced] = useState(false);
  // Launch state: `launching` starts the 3D burst, `leaving` fades the screen to dark just before onEnter.
  const [launching, setLaunching] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // One clock drives both the cartoon and the explosion; "Skip intro" moves it forward.
  const startRef = useRef<number | null>(null);
  const skipRef = useRef(0);
  const clock = useRef(() => (startRef.current === null ? 0 : (performance.now() - startRef.current) / 1000 + skipRef.current)).current;
  const skip = () => { skipRef.current += Math.max(0, TIMELINE.buildAt - clock()); };
  const origin = useRef({ x: 0, y: 0 }); // screen position of the logo centre, read by <TechScene>
  const exitTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => exitTimers.current.forEach(clearTimeout), []);

  /** Remember (for this browser tab) that the intro has been seen. */
  const markSeen = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* storage can be blocked; ignore */
    }
  };

  /* ---- Skip the whole intro if it was already seen (only when oncePerVisit) ---- */
  useEffect(() => {
    if (!oncePerVisit) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) onEnter?.();
    } catch {
      /* ignore */
    }
  }, [oncePerVisit, onEnter]);

  /* ---- Main effect: story clock and the explosion drawn on the canvas ---- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const logoEl = logoRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !logoEl || !ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(prefersReduced);
    if (prefersReduced) return;

    const SPARK_COLS = ["11,31,75", "31,78,156", "176,132,20"];
    const sparks = Array.from({ length: 90 }, () => ({ ang: rand(0, Math.PI * 2), speed: rand(250, 700), col: SPARK_COLS[Math.floor(Math.random() * 3)] }));

    let w = 0, h = 0, cx = 0, cy = 0, unit = 1;
    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = logoEl.getBoundingClientRect();
      unit = Math.min(r.width / VB.w, r.height / VB.h);
      cx = r.left + r.width / 2 + (LOGO.cx - (VB.x + VB.w / 2)) * unit;
      cy = r.top + r.height / 2 + (LOGO.cy - (VB.y + VB.h / 2)) * unit;
    };
    layout();
    window.addEventListener("resize", layout);

    startRef.current = performance.now();
    let raf = 0;
    let built = false;

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      // THE EXPLOSION (eb = seconds since the symbols combined): flash, shockwave, sparks.
      const eb = clock() - TIMELINE.buildAt;
      if (eb >= 0 && !built) {
        built = true;
        setBuilding(true);
        markSeen();
      }
      if (eb > 0 && eb < 1.6) {
        const fa = Math.max(0, 1 - eb / 0.5);
        if (fa > 0) {
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 320);
          g.addColorStop(0, `rgba(240,200,80,${0.9 * fa})`);
          g.addColorStop(1, "rgba(212,166,42,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        const sk = Math.min(1, eb / 0.9);
        ctx.strokeStyle = `rgba(31,78,156,${0.9 * (1 - sk)})`;
        ctx.lineWidth = 2 + 8 * (1 - sk);
        ctx.beginPath();
        ctx.arc(cx, cy, unit * 60 + sk * Math.max(w, h) * 0.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2;
        for (const sp of sparks) {
          const d = sp.speed * unit * (1 - Math.exp(-eb * 3));
          ctx.strokeStyle = `rgba(${sp.col},${1 - eb / 1.6})`;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(sp.ang) * d * 0.75, cy + Math.sin(sp.ang) * d * 0.75);
          ctx.lineTo(cx + Math.cos(sp.ang) * d, cy + Math.sin(sp.ang) * d);
          ctx.stroke();
        }
      }

      if (eb < 1.6) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
    };
  }, [clock]);

  /* ---- Optional automatic move to the next page ---- */
  useEffect(() => {
    if (!autoAdvanceMs || !onEnter || !building) return;
    const timer = setTimeout(onEnter, BUILD.cta * 1000 + autoAdvanceMs);
    return () => clearTimeout(timer);
  }, [autoAdvanceMs, onEnter, building]);

  /** Explore: find the logo centre, recoil the logo, fire the burst, fade out, then go. */
  const handleClick = () => {
    if (launching) return;
    markSeen();
    if (reduced) { onEnter?.(); return; } // reduced motion: no burst, go straight in
    const el = logoRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      const unit = Math.min(r.width / VB.w, r.height / VB.h);
      origin.current = {
        x: r.left + r.width / 2 + (LOGO.cx - (VB.x + VB.w / 2)) * unit,
        y: r.top + r.height / 2 + (LOGO.cy - (VB.y + VB.h / 2)) * unit,
      };
    }
    setLaunching(true);
    const tilt = tiltRef.current;
    if (tilt) { tilt.style.transform = "scale(1.07)"; exitTimers.current.push(setTimeout(() => { tilt.style.transform = ""; }, 180)); } // recoil
    exitTimers.current.push(setTimeout(() => setLeaving(true), LAUNCH.fadeAt * 1000));
    exitTimers.current.push(setTimeout(() => onEnter?.(), LAUNCH.total * 1000));
  };

  // Quadrant start times, clockwise from the top-left, and when each quadrant's icon starts drawing.
  const q = [0, 1, 2, 3].map((i) => i * BUILD.quadStagger);
  const icon = q.map((t) => t + BUILD.iconLag);
  const centre = `${LOGO.cx}px ${LOGO.cy}px`;
  /** Fade-in style shared by the brand text. */
  const reveal: React.CSSProperties = { opacity: building || reduced ? 1 : 0, transition: "opacity 1s ease", transitionDelay: reduced ? "0s" : `${BUILD.rings}s` };

  return (
    <main
      className={`relative flex min-h-svh items-center justify-center overflow-hidden pb-24 pt-24 ${building ? "cs-shake" : ""}`}
      style={{
        background:
          "#f4f6fb",
      }}
    >
      <style>{CSS}</style>

      {/* Background: 3D computers, servers, cryptography and neural links. Appears after the explosion. */}
      <TechScene show={building || reduced} launch={launching} origin={origin} reduced={reduced} />

      {/* Brand text and welcome message */}
      <div className="absolute inset-x-0 top-3 z-10 text-center text-[#0b1f4b] drop-shadow-[0_2px_8px_rgba(255,255,255,.8)]" style={reveal}>
        <div className={launching ? "cs-throw" : ""}>
          <h1 className="text-3xl font-bold sm:text-4xl">MUBAS</h1>
          <p className="text-lg font-semibold text-[#2f5aa8] sm:text-xl">Welcome to CoSISS</p>
        </div>
      </div>

      {!building && !reduced && (
        <button type="button" onClick={skip} className="absolute bottom-6 right-6 z-[26] rounded-full border border-[#0b1f4b]/30 bg-white/80 px-4 py-2 text-sm font-semibold text-[#0b1f4b] hover:bg-white">
          Skip intro
        </button>
      )}

      {/* Explore button. The wrapper handles the fade-in; the button keeps its own hover motion.
          z-[25] keeps it ABOVE the logo, and it has its own space (the logo is shorter, see height below). */}
      <div className="absolute bottom-6 left-1/2 z-[25] -translate-x-1/2"
        style={{ ...reveal, transitionDelay: "0s", transitionDuration: ".3s", ...(launching ? { opacity: 0, transitionDelay: "0s", transitionDuration: ".25s" } : {}), pointerEvents: building || reduced ? "auto" : "none" }}>
        <button type="button" onClick={handleClick} disabled={launching || !(building || reduced)}
          className="cs-cta group inline-flex h-14 items-center gap-3 whitespace-nowrap rounded-full border-2 border-[#d4a62a] bg-[#25468c] hover:bg-[#1b3a78] px-10 text-lg font-bold text-white transition-all duration-200 hover:-translate-y-1 hover:scale-105 active:scale-95 disabled:opacity-60">
          Explore CoSISS
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>

      {/* Fade to dark that hands over to the site (the background objects are thrown by <TechScene>) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 bg-white transition-opacity duration-700" style={{ opacity: leaving ? 1 : 0 }} />

      {/* Layer 1: the explosion */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Layer 2: the cartoon, then the logo (a button once it has been built) */}
      <div className="relative z-10" style={{ height: "min(66vh, 680px, calc(96vw * 520 / 480))", aspectRatio: `${VB.w} / ${VB.h}` }}>
      {!reduced && <StudentScene clock={clock} />}
      <button
        ref={logoRef}
        type="button"
        onClick={handleClick}
        disabled={launching || !(building || reduced)}
        aria-label="Enter CoSISS"
        className={`relative block h-full w-full cursor-pointer disabled:cursor-default rounded-3xl outline-none ${launching ? "cs-throw" : ""} focus-visible:ring-4 focus-visible:ring-[#d4a62a]/70`}
      >
        {/* This wrapper is what tilts in 3D towards the cursor */}
        <span
          ref={tiltRef}
          className="block h-full w-full"
          style={{ transition: "transform .25s ease-out" }}
        >
          <svg
            viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
            className={`cs-svg h-full w-full drop-shadow-[0_14px_26px_rgba(11,31,75,.18)] ${building ? "building" : ""} ${reduced ? "static" : ""}`}
            style={{ overflow: "visible" }} 
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              {/* Soft blue-to-gold glow behind the logo */}
              <radialGradient id="cs-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1c4fa0" stopOpacity="0.55" />
                <stop offset="60%" stopColor="#d4a62a" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#1c4fa0" stopOpacity="0" />
              </radialGradient>
              {/* Invisible arc the society name is written along. The bottom 90 degrees stay free for the CoSISS wordmark. */}
              <path id="cs-arc" d="M168.5 401.5 A186 186 0 1 1 431.5 401.5" fill="none" />
              <clipPath id="cs-disc">
                <circle cx={LOGO.cx} cy={LOGO.cy} r={LOGO.discRadius} />
              </clipPath>
            </defs>

            {/* Breathing glow behind everything */}
            <circle
              className="cs-in cs-halo"
              cx={LOGO.cx}
              cy={LOGO.cy}
              r={330}
              fill="url(#cs-halo)"
              style={at(0, { transformOrigin: centre })}
            />

            {/* Dark plate behind the logo so it separates from the background */}
            <circle className="cs-in" cx={LOGO.cx} cy={LOGO.cy} r={224} fill={COLORS.plate} style={at(0)} />

            {/* ============ The four quadrants, built one after another (clockwise) ============ */}
            <g clipPath="url(#cs-disc)">
              <g className="cs-quad" style={at(q[0], { transformOrigin: centre })}>
                <rect x={165} y={135} width={135} height={135} fill={COLORS.white} />
              </g>
              <g className="cs-quad" style={at(q[1], { transformOrigin: centre })}>
                <rect x={300} y={135} width={135} height={135} fill={COLORS.blue} />
              </g>
              <g className="cs-quad" style={at(q[2], { transformOrigin: centre })}>
                <rect x={300} y={270} width={135} height={135} fill={COLORS.white} />
              </g>
              <g className="cs-quad" style={at(q[3], { transformOrigin: centre })}>
                <rect x={165} y={270} width={135} height={135} fill={COLORS.blue} />
              </g>
            </g>

            {/* Top-left: </> strokes on */}
            <g fill="none" stroke={COLORS.navy} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
              <path className="cs-draw" pathLength={1} d="M218 190 L204 202 L218 214" style={at(icon[0])} />
              <path className="cs-draw" pathLength={1} d="M246 190 L260 202 L246 214" style={at(icon[0] + 0.12)} />
              <path className="cs-draw" pathLength={1} d="M236 186 L228 218" style={at(icon[0] + 0.24)} />
            </g>

            {/* Top-right: monitor outlines, then its stand */}
            <g fill="none" stroke={COLORS.gold} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
              <rect className="cs-draw" pathLength={1} x={340} y={180} width={56} height={36} rx={4} style={at(icon[1])} />
              <path className="cs-draw" pathLength={1} d="M368 216 L368 228" style={at(icon[1] + 0.5)} />
              <path className="cs-draw" pathLength={1} d="M354 230 L382 230" style={at(icon[1] + 0.6)} />
            </g>

            {/* Bottom-right: network connects, then its nodes pop */}
            <g fill="none" stroke={COLORS.blue} strokeWidth={4} strokeLinecap="round">
              <path className="cs-draw" pathLength={1} d="M348 350 L368 322" style={at(icon[2])} />
              <path className="cs-draw" pathLength={1} d="M368 322 L392 342" style={at(icon[2] + 0.12)} />
              <path className="cs-draw" pathLength={1} d="M392 342 L372 360" style={at(icon[2] + 0.24)} />
              <path className="cs-draw" pathLength={1} d="M372 360 L348 350" style={at(icon[2] + 0.36)} />
            </g>
            {([[348, 350], [368, 322], [392, 342], [372, 360]] as const).map(([nx, ny], i) => (
              <circle
                key={i}
                className="cs-pop"
                cx={nx}
                cy={ny}
                r={7}
                fill={COLORS.white}
                stroke={COLORS.blue}
                strokeWidth={4}
                style={at(icon[2] + 0.2 + i * 0.1, { transformOrigin: `${nx}px ${ny}px` })}
              />
            ))}

            {/* Bottom-left: cloud puffs out */}
            <path
              className="cs-pop"
              d="M210 355 C196 355 194 332 212 330 C214 312 240 308 247 326 C266 322 270 355 250 355 Z"
              fill={COLORS.gold}
              style={at(icon[3], { transformOrigin: "232px 336px" })}
            />

            {/* ============ Gold rings trace around (start at the top) ============ */}
            <g fill="none" stroke={COLORS.gold} transform={`rotate(-90 ${LOGO.cx} ${LOGO.cy})`}>
              <circle className="cs-draw cs-ring" pathLength={1} cx={LOGO.cx} cy={LOGO.cy} r={165} strokeWidth={3.5} style={at(BUILD.rings)} />
              <circle className="cs-draw cs-ring" pathLength={1} cx={LOGO.cx} cy={LOGO.cy} r={207} strokeWidth={1.2} strokeOpacity={0.5} style={at(BUILD.rings + 0.2)} />
              <circle className="cs-draw cs-ring" pathLength={1} cx={LOGO.cx} cy={LOGO.cy} r={218} strokeWidth={4} style={at(BUILD.rings + 0.4)} />
            </g>

            {/* Society name curved around the logo, between the two inner gold rings */}
            <text className="cs-in" fontSize={19} fontWeight={700} fill={COLORS.blueDeep}
              fontFamily="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif"
              style={at(BUILD.rings + 0.6)}>
              <textPath href="#cs-arc" startOffset={28} textLength={820} lengthAdjust="spacing">
                COMPUTER SCIENCE AND INFORMATION SYSTEMS SOCIETY
              </textPath>
            </text>

            {/* Wordmark that is part of the logo itself */}
            <text
              className="cs-in"
              x={LOGO.cx}
              y={466}
              textAnchor="middle"
              fontSize={28}
              fontWeight={700}
              fill={COLORS.navy}
              fontFamily="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif"
              style={at(BUILD.word)}
            >
              CoSISS
            </text>

            {/* Tagline under the seal, italic, as in the original artwork */}
            <text className="cs-in" x={LOGO.cx} y={528} textAnchor="middle" fontSize={17} fontStyle="italic" fill={COLORS.blueDeep}
              fontFamily="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" style={at(BUILD.word + 0.15)}>
              &ldquo;Inspiring the Next Tech Revolution&rdquo;
            </text>

          </svg>
        </span>
      </button>
      </div>
    </main>
  );
}

/* ===========================================================================
 * 6. CSS (kept next to the component so the file is self-contained)
 *
 * Every animated piece of the logo starts hidden and is revealed when the
 * `building` class is added to the SVG. Each piece reads its own start delay
 * from the `--d` variable set by the `at()` helper above.
 * With reduced motion the `static` class shows everything finished instead.
 * ========================================================================= */

const CSS = `
/* Starting (hidden) states */
.cs-in   { opacity: 0; }
.cs-quad { opacity: 0; transform: scale(.82); }
.cs-pop  { opacity: 0; transform: scale(.3); }
.cs-draw { stroke-dasharray: 1 2; stroke-dashoffset: 1.05; } /* line is "undrawn" */
.cs-fx   { opacity: 0; }

/* Playing the build */
.cs-svg.building .cs-in    { animation: cs-fade .8s ease-out both; animation-delay: var(--d); }
.cs-svg.building .cs-quad  { animation: cs-quad .55s cubic-bezier(.2,1.2,.3,1) both; animation-delay: var(--d); }
.cs-svg.building .cs-pop   { animation: cs-pop .5s cubic-bezier(.2,1.5,.4,1) both; animation-delay: var(--d); }
.cs-svg.building .cs-draw  { animation: cs-draw .7s ease-out both; animation-delay: var(--d); }
.cs-svg.building .cs-draw.cs-ring { animation-duration: .9s; }
.cs-svg.building .cs-halo  { animation: cs-fade 1s ease-out both; animation-delay: var(--d); }
.cs-svg.building .cs-chev  { animation: cs-fade .6s ease-out both; animation-delay: var(--d); }

/* Reduced motion: show the finished logo, no effects */
.cs-svg.static .cs-in, .cs-svg.static .cs-quad, .cs-svg.static .cs-pop { opacity: 1; transform: none; animation: none; }
.cs-svg.static .cs-draw { stroke-dashoffset: 0; animation: none; }
.cs-svg.static .cs-fx { display: none; }

/* The logo and MUBAS throw themselves at the viewer after the background objects */
.cs-throw { animation: cs-throw .9s cubic-bezier(.5,0,.9,.5) both; animation-delay: ${LAUNCH.logoAt}s; }
@keyframes cs-throw { from { transform: scale(1); opacity: 1; } to { transform: scale(7); opacity: 0; } }
/* Short screen shake on the explosion */
.cs-shake { animation: cs-shake .45s linear; }
@keyframes cs-shake { 0%,100% { translate: 0 0; } 20% { translate: -6px 3px; } 40% { translate: 5px -4px; } 60% { translate: -4px -2px; } 80% { translate: 3px 3px; } }
/* Explore button: a soft gold ring that breathes outward so the button is easy to spot */
.cs-cta { box-shadow: 0 8px 30px rgba(27,58,120,.45); animation: cs-ring 2.2s ease-out infinite; }
.cs-cta:disabled { animation: none; }
@keyframes cs-ring { 0% { box-shadow: 0 8px 30px rgba(27,58,120,.45), 0 0 0 0 rgba(47,90,168,.65); } 70%, 100% { box-shadow: 0 8px 30px rgba(27,58,120,.45), 0 0 0 16px rgba(47,90,168,0); } }
@keyframes cs-fade    { from { opacity: 0; } to { opacity: 1; } }
@keyframes cs-quad    { from { opacity: 0; transform: scale(.82); } to { opacity: 1; transform: scale(1); } }
@keyframes cs-pop     { from { opacity: 0; transform: scale(.3); }  to { opacity: 1; transform: scale(1); } }
@keyframes cs-draw    { from { stroke-dashoffset: 1.05; } to { stroke-dashoffset: 0; } }
`;
