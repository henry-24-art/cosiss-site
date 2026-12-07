# COSISS design tokens

Source of truth: `src/app/globals.css`. Canvas and other non-CSS code reads the same variables through `src/lib/tokens.ts`.
Requirements this implements: PRD NFR-04, CMS-13, UX-07, section 11 ("the design uses tokens"); TRD sections 11, 18.2 and 31.

## The three layers

| Layer | Prefix | Defined in | Who may use it |
|---|---|---|---|
| 1. Brand ramp | `--brand-*` | `:root` | Fixed brand art (logo, scene art). Not changed by light/dark. |
| 2. Scene ramp | `--scene-*` | `:root` | Canvas scenes and the intro. The water is always night, in both modes. |
| 3. Semantic | `--primary`, `--accent`, `--background`, `--foreground`, `--surface`, `--card`, `--border`, `--ring`, `--muted*`, `--band*`, `--glass-*` | `:root` and `.dark` | Components and shadcn/ui. The theme editor (CMS-13) overrides these at runtime. |

Rule: components use layer 3. Raw hex or rgb values in components are a bug. `next-themes` only switches the `.dark` class; it never holds colours (TRD 31).

## Layer 1: brand ramp

| Token | Value | Note |
|---|---|---|
| `--brand-navy` | #0b1a3a | |
| `--brand-royal-deep` | #25468c | logo quadrants |
| `--brand-royal` | #315caa | becomes `--primary` (light) |
| `--brand-royal-bright` | #3f74d6 | merged from #3a6fd0 and #3f74d6 |
| `--brand-royal-light` | #8eafe8 | becomes `--primary` (dark) |
| `--brand-royal-pale` | #cfe0ff | |
| `--brand-gold` | #d6aa28 | the accent; the effective value was #d6aa28, the old first block said #d4a62a |
| `--brand-gold-bright` | #f1c94f | |
| `--brand-gold-shadow` | #91690e | gold-tinted shadows |
| `--brand-ink` | #17191f | |
| `--brand-slate` | #20232a | |
| `--brand-grey` | #62646b | |
| `--brand-mist` | #c9cbd0 | |
| `--brand-paper` | #fffefa | light background |
| `--brand-sand` | #f5f3ed | light surface |
| `--brand-line` | #e7e3da | light border |
| `--brand-frost` | #f4f6fb | |
| `--brand-ice` | #d5ddf0 | footer text |
| `--brand-white`, `--brand-black` | #ffffff, #000000 | |

## Layer 2: scene ramp

`--scene-ink` #050f26, `--scene-night` #07142e, `--scene-navy` #06122b, `--scene-royal-deep` #143a80, `--scene-royal` #17408f,
`--scene-royal-light` #1b4aa0, `--scene-wave-royal` #1f4496, `--scene-wave-bright` #4f7fd6, `--scene-foam` #e9edf8,
`--scene-sky` #7fb0ff, `--scene-sky-mid` #6fa2f5, `--scene-sky-soft` #a9c4f7.

## Other tokens

- Motion: `--ease-out`, `--dur-fast` 150ms, `--dur-base` 180ms, `--dur-wave-in` 820ms, `--dur-wave-out` 880ms. The wave reads the last two at the start of each transition.
- Glass: `--glass-bg`, `--glass-solid`, `--glass-border`, `--glass-blur`, used by the single `.glass` utility, which drops to a solid surface under `prefers-reduced-transparency` (TRD 11).
- Type: `--font-sans`, `--font-display`, `--font-mono`. Radius: `--radius`.

## Using tokens from code

```ts
import { TOKEN, readRgb, readColor, readMs } from "@/lib/tokens";
const gold = readRgb(TOKEN.gold);              // "214,170,40" for rgba(${gold},0.5)
const night = readColor(TOKEN.sceneNight);     // gradient stops, fillStyle
const ms = readMs(TOKEN.durWaveIn);            // 820
```

Read at draw start, not at module load, so a theme saved from the theme editor is picked up. Any CSS colour format is accepted.
Server render uses fallbacks that mirror this file.

## What changed in this pass

1. `globals.css`: added layers 1 and 2, motion and glass tokens; semantic tokens now point at layer 1; removed the stale header comment.
2. Merged the stacked `:root` override block (the "Obsidian-inspired" block) into the first `:root`. Before, the first block's values were dead and the real ones were hidden further down.
3. Replaced about 60 raw colours in the stylesheet with `var()` or `color-mix()`; added `.glass`.
4. Canvas scenes and the wave use tokens through `tokens.ts`. Near duplicate navies were merged (#173f86, #17408f, #1a438c became `--scene-royal`); shifts are 1 to 9 units per channel.
5. Logo, footer, `neural-network.ts` fallback and the browser `themeColor` meta now match the tokens. The dark `themeColor` was #fffefa (a light colour); it is now #17191f.

## Contrast audit (WCAG AA, computed from the values above)

All text pairs pass in light and dark (4.5:1 or better) except the following:

| Pair | Ratio | Needs | Where it bites |
|---|---|---|---|
| Light: gold accent as text on paper | 2.16:1 | 3:1 (large text) | `.display em` headline emphasis uses `--accent` in light mode |
| Light: `--border` on paper | 1.27:1 | 3:1 for form fields | Decorative card dividers are exempt; form field borders are not (check `--input`) |
| Dark: `--border` on background | 1.71:1 | 3:1 for form fields | Same as above |

CMS-13 says the theme editor must refuse failing pairs, so these should be settled before the editor ships.

## Still open (needs a decision, not a code fix)

- `layout.tsx` sets `forcedTheme="light"` with `enableSystem={false}`. NFR-04 asks for light and dark following the device, with a manual switch. The dark tokens exist but the site never shows them.
- Final brand hex values are pending the Publicity Director (PRD Q9 and Q14). Change layer 1 and everything follows.
- `components/intro/cosiss-intro.tsx` still holds about 52 raw colours. It is a 47 KB file and was left alone to avoid visual regressions; it should move to layer 2.
- The scene ramp has more near duplicates than the design needs; a design pass could cut it to six steps.
