/**
 * Design tokens for code that cannot use CSS directly (canvas scenes, charts, PDFs).
 *
 * Source of truth is src/app/globals.css (see docs/design-tokens.md). This file never
 * defines a colour of its own except as a FALLBACK for the server render and for the
 * first frame before styles are available; the fallbacks mirror globals.css and are
 * only used when a CSS variable cannot be read.
 *
 * PRD NFR-04 / CMS-13: every colour is configurable at runtime, so canvas code must
 * read the variables again each time it starts (call readColor / readMs at draw start,
 * not at module load).
 */

/** Names of the CSS variables that canvas code may read. Add here, then in globals.css. */
export const TOKEN = {
  // brand ramp
  gold: "--brand-gold",
  royalLight: "--brand-royal-light",
  white: "--brand-white",
  // scene ramp (night water)
  sceneInk: "--scene-ink",
  sceneNight: "--scene-night",
  sceneNavy: "--scene-navy",
  sceneRoyalDeep: "--scene-royal-deep",
  sceneRoyal: "--scene-royal",
  sceneRoyalLight: "--scene-royal-light",
  sceneWaveRoyal: "--scene-wave-royal",
  sceneWaveBright: "--scene-wave-bright",
  sceneFoam: "--scene-foam",
  sceneSky: "--scene-sky",
  // motion
  durWaveIn: "--dur-wave-in",
  durWaveOut: "--dur-wave-out",
} as const;

export type TokenName = (typeof TOKEN)[keyof typeof TOKEN];

/** Fallbacks, identical to globals.css. Used on the server and if a variable is missing. */
export const FALLBACK: Record<TokenName, string> = {
  "--brand-gold": "#d6aa28",
  "--brand-royal-light": "#8eafe8",
  "--brand-white": "#ffffff",
  "--scene-ink": "#050f26",
  "--scene-night": "#07142e",
  "--scene-navy": "#06122b",
  "--scene-royal-deep": "#143a80",
  "--scene-royal": "#17408f",
  "--scene-royal-light": "#1b4aa0",
  "--scene-wave-royal": "#1f4496",
  "--scene-wave-bright": "#4f7fd6",
  "--scene-foam": "#e9edf8",
  "--scene-sky": "#7fb0ff",
  "--dur-wave-in": "820ms",
  "--dur-wave-out": "880ms",
};

const isBrowser = () => typeof window !== "undefined" && typeof document !== "undefined";

/** Raw value of a CSS variable on <html>, or its fallback. */
export function readVar(name: TokenName): string {
  if (!isBrowser()) return FALLBACK[name];
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || FALLBACK[name];
}

let probe: CanvasRenderingContext2D | null = null;

/**
 * Any CSS colour (hex, rgb, hsl, oklch, color-mix, var()) to an [r, g, b] triple.
 * Painting one pixel makes the browser do the parsing, so a theme saved from the
 * theme editor in any colour format still works.
 */
export function toRgb(css: string): [number, number, number] | null {
  if (!isBrowser()) return null;
  if (!probe) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    probe = c.getContext("2d", { willReadFrequently: true });
  }
  if (!probe) return null;
  probe.clearRect(0, 0, 1, 1);
  const sentinel = "#010203";
  probe.fillStyle = sentinel;
  probe.fillStyle = css; // an invalid value is ignored and the sentinel stays
  if (probe.fillStyle === sentinel && css.trim().toLowerCase() !== sentinel) return null;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
};

/** A token as "r,g,b", ready for `rgba(${rgb},0.5)` in canvas code. */
export function readRgb(name: TokenName): string {
  const parsed = toRgb(readVar(name)) ?? hexToRgb(FALLBACK[name]);
  return parsed.join(",");
}

/** A token as a CSS colour string, for gradient stops and fillStyle. */
export function readColor(name: TokenName): string {
  const raw = readVar(name);
  return toRgb(raw) ? raw : FALLBACK[name];
}

/** A duration token ("820ms" or "0.82s") as milliseconds. */
export function readMs(name: TokenName): number {
  const raw = readVar(name);
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return parseFloat(FALLBACK[name]);
  return raw.endsWith("ms") ? n : n * 1000;
}
