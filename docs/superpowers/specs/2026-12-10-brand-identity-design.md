# PerceptionUI brand identity: palette, logo, icons

Status: **approved** · 2026-12-10 · builds on [the logo decision](2026-12-10-logo-design.md)

## Why

PerceptionUI is a UI component library (later blocks, templates, backgrounds) built on **Base UI** primitives and **Tailwind CSS v4**. Its name comes from the definition of perception (*notice, organize, interpret*), and its purpose is to make websites get noticed in an AI era of sameness. The identity has to look like that promise: one unmistakable color, calm everything else, and a logo that holds up from a 16px favicon to a hero.

## Goals

1. Brand color tokens in the Tailwind `@theme`, in OKLCH: an **Acid** scale and a **neutral** scale tinted to Acid's hue.
2. Role tokens (background, surface, text, accent...) mapped for a **dark default theme** and a **light theme**, every text pair at WCAG AA or better.
3. A reusable `Logo` component: the mark, the lockup with the wordmark, and the animated hero version, with per-theme colors.
4. Favicon, Apple touch icon and social (Open Graph) image generated from the final mark.
5. Theme switching: dark by default, light on request, no flash on load.

## Non-goals

- A themeable token layer for people who install the components (brand-only for now).
- Designing the site itself (homepage, docs layout). The current starter page only gets restyled enough to show the tokens and logo working.
- P3 wide-gamut color.

## Anti-goals (failure even if it "works")

- Any purple or gradient accent.
- Bright Acid used as text or thin shapes on light backgrounds (1.2:1).
- A flash of the wrong theme on load.
- Hex values in `@theme`, or colors picked by eye outside the scales and roles below.

## Approaches considered

| | Approach | Trade-off | |
|---|---|---|---|
| A | Role tokens only (~10 per theme) | Smallest, but any new need is improvised and the palette drifts | |
| **B** | **Two tonal scales + role tokens on top** | Matches Tailwind v4 conventions (`bg-acid-200`); about 2× the values | **Picked** |
| C | Generated from one seed hue | Right for future consumer theming; overkill while brand-only | |

## Decided values

### Scales (one hue per ramp)

| Step | Acid (H 125) | Neutral (H 125) |
|---|---|---|
| 50 | `oklch(0.971 0.022 125)` | `oklch(0.985 0.004 125)` |
| 100 | `oklch(0.936 0.084 125)` | `oklch(0.962 0.006 125)` |
| **200** | **`oklch(0.9 0.224 125)` ← brand Acid** | `oklch(0.915 0.007 125)` |
| 300 | `oklch(0.815 0.183 125)` | `oklch(0.855 0.008 125)` |
| 400 | `oklch(0.742 0.185 125)` | `oklch(0.72 0.009 125)` |
| 500 | `oklch(0.668 0.166 125)` | `oklch(0.585 0.009 125)` |
| 600 | `oklch(0.59 0.147 125)` | `oklch(0.47 0.009 125)` |
| 700 | `oklch(0.515 0.128 125)` | `oklch(0.375 0.008 125)` |
| 800 | `oklch(0.44 0.104 125)` | `oklch(0.285 0.007 125)` |
| 900 | `oklch(0.37 0.078 125)` | `oklch(0.215 0.006 125)` |
| 950 | `oklch(0.27 0.051 125)` | `oklch(0.165 0.005 125)` |

Steps are named by lightness, so the brand color is `acid-200` (it's a light color), and components should use the role tokens rather than raw steps.

### Roles

| Role | Dark (default) | Light | Contrast (dark · light) |
|---|---|---|---|
| bg | neutral-950 | neutral-100 | - |
| surface | neutral-900 | neutral-50 | - |
| raised | neutral-800 | `oklch(1 0 0)` | - |
| border | white / 9% | black / 8% | - |
| text | neutral-100 | neutral-950 | 17.3 · 17.3 |
| muted | neutral-400 | neutral-600 | 7.8 · 6.1 |
| subtle (placeholder, meta) | neutral-500 | neutral-500 | 4.6 · 3.8 (non-text) |
| accent (fills, button) | acid-200 | `oklch(0.71 0.177 125)` | 15.0 · 2.2 (shapes only) |
| accent-hover | `oklch(0.85 0.214 125)` | `oklch(0.77 0.177 125)` | - |
| on-accent (button label) | neutral-950 | neutral-950 | 15.0 · 7.8 |
| accent-text (links, highlights) | acid-200 | `oklch(0.505 0.127 125)` | 15.0 · 5.1 |
| accent-tint (chips) | `oklch(0.235 0.036 125)` | `oklch(0.945 0.045 125)` | text on it 12.9 · 4.9 |
| focus ring | white / 55% | black / 50% | neutral by rule, never Acid |

### Logo

- Geometry and motion are final (see the logo decision): layer size 50, offset 22, radius 13, window 10, gap 0; parallax 2.5; entrance 650ms.
- Dark: front `oklch(0.55 0.006 125)` (gray), back acid-200. Light: front neutral-950, back `oklch(0.71 0.177 125)`.
- One-color reproductions merge the layers: accepted.
- Wordmark: "perceptionui", Geist semibold, tracking −0.045em.

## How it gets built (my calls, marked so you can veto)

- **Tokens** live in `src/app/globals.css`: scales in `@theme`, roles as CSS variables under `[data-theme="dark"]` / `[data-theme="light"]`, exposed to Tailwind as `bg-bg`, `text-muted`, `bg-accent` etc. via `@theme inline`. *(my call)*
- **Theme switching**: `<html data-theme="dark">` is rendered by default; a tiny blocking script in `<head>` swaps to `light` before paint if the visitor chose it (saved in `localStorage`). Dark stays the default even when the OS is in light mode, because you asked for dark by default. A Tailwind `@custom-variant` maps `dark:` to the attribute. *(my call)*
- **Logo component**: `src/components/brand/logo.tsx` exporting `Logo` (mark or lockup, static) and `LogoAnimated` (the hero version with entrance and parallax, reduced-motion safe). Colors come from `--logo-front` / `--logo-back` role variables. *(my call)*
- **Icons**: `src/app/icon.svg` (switches colors with the browser's own light/dark setting), `apple-icon.png` (dark-mode mark on an ink tile), `opengraph-image` (dark, mark + wordmark). *(my call)*
- **Cleanup**: delete `src/app/proto/`; the starter page is restyled to the tokens with the logo so everything can be seen working.

## Left to the builder

Exact Open Graph image layout, file and export names, the theme toggle's look (a plain icon button is enough for now), and Tailwind utility naming details, as long as they follow the roles above.
