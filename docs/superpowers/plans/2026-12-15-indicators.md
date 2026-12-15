# Indicators Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Seven Spinner variants, dashed and dotted Separators, a circular Progress, and shadcn-compatible `scroll-fade` utilities used by Scroll Area.

**Architecture:** The CSS that Tailwind classes can't express (spinner keyframes, scroll-driven fade) goes into `packages/perceptionui/tailwind.css`, which becomes version 0.2.0. Spinner animations are `@theme` animations (`animate-spinner-*`), so a project only gets the keyframes it uses. Each component change is a prop on the existing component; defaults render exactly what they render today, except Scroll Area's fade.

**Tech Stack:** Next.js 16.5, React 19, Tailwind v4.3, Base UI 1.9.0, Lucide, Vitest 4 (happy-dom for `*.dom.test.tsx`), Tailwind's `compile` plus lightningcss for package tests.

**Spec:** `docs/superpowers/specs/2026-12-15-indicators-design.md`

## Global Constraints

- No em dash, en dash or ellipsis character anywhere; hyphens and "..." only (`src/punctuation.test.ts`).
- Icons only from `lucide-react`; no text characters standing in for icons.
- Registry components pin `@base-ui/react@1.9.0` when they use Base UI, use no site-only tokens (`brand`, `primary-hover`, `logo-`), and examples work outside Next.js.
- Components that use the package list `perceptionui` in `dependencies` and carry `css: { '@import "perceptionui/tailwind.css"': {} }`, as Dialog does.
- Defaults stay as today: Spinner `ring`, Separator `solid`, Progress the bar.
- Every animation has a reduced-motion path: nothing turns or travels.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Content that fits its box** shows no fade at all. Task 1 test: the fade's edge sizes default to `0px` outside the scroll animation, so an inactive timeline leaves the mask fully opaque. Checked in the browser in Task 6.
2. **A browser without scroll-driven animations** (Firefox) shows no fade, never a fixed one. Task 1 test: every `mask-image` the fade sets sits inside `@supports (animation-timeline: scroll())`.
3. **Right-to-left pages:** `scroll-fade-x`, `-s` and `-e` follow the reading direction. Task 1 test: a `:dir(rtl)` rule flips the inline gradient.
4. **Circular progress with a custom range or an out-of-range value** (`value={3} max={5}`, `value={140}`): the ring shows 60%, and a full ring. Task 4 test.
5. **Keyboard focus on a fading Scroll Area:** the focus ring sits on the root, outside the mask, so it never fades at the edges. Task 5 test.

---

### Task 1: The package: spinner animations and scroll-fade, 0.2.0

**Files:**
- Modify: `packages/perceptionui/tailwind.css`, `packages/perceptionui/package.json` (version `0.2.0`, `homepage` stays), `packages/perceptionui/README.md` (list the three utility families)
- Test: `packages/perceptionui/tailwind.test.ts`, `packages/perceptionui/package.test.ts`
- Commit with it: the spec and this plan

**Interfaces:**
- Produces, as Tailwind utilities from the package:
  - `animate-spinner-turn` (1400ms linear infinite rotation), `animate-spinner-arc` (1400ms ease-in-out dash), `animate-spinner-fade` (800ms linear, opacity 1 to 0.15), `animate-spinner-dot` (900ms ease-in-out, rise 3.5px and 0.35 to 1 opacity at 30%), `animate-spinner-dot-fade` (1800ms, opacity only), `animate-spinner-bar` (900ms ease-in-out, scale-y 0.35 to 1 at 35%), `animate-spinner-pulse` (1200ms `cubic-bezier(0.23,1,0.32,1)`, scale 1 to 2.6, opacity 0.8 to 0), `animate-spinner-cell` (1100ms ease-in-out, opacity 0.2 to 1 at 40%). Keyframe bodies are the prototype's, kept in the scratchpad copy `proto.css` and in the spec's table.
  - `scroll-fade`, `scroll-fade-y`, `scroll-fade-x`, `scroll-fade-t|b|l|r|s|e`, `scroll-fade-<number>` and `scroll-fade-[<value>]` (set `--scroll-fade-size`, default `3rem`), `scroll-fade-{t,b,s,e}-<number>` (per-edge sizes), `scroll-fade-none` (`--scroll-fade-mask: none`).

- [ ] **Step 1: Write the failing tests** in `tailwind.test.ts`, building the new class names alongside the Morph's:
  - `"each spinner animation ships its keyframes and timing"`: for every `animate-spinner-*` above, the built CSS contains its `animation` shorthand with the duration and an `@keyframes` block of the same name.
  - `"the fade only exists where the browser can tie it to scrolling"`: every rule setting `mask-image` for `scroll-fade*` is inside `@supports (animation-timeline: scroll())`; outside it no `scroll-fade` rule sets `mask-image`.
  - `"at rest and without overflow the mask is fully opaque"`: the `@property` registrations for the edge variables have `initial-value: 0px`, and the vertical fade's animation uses `animation-timeline: scroll(self y)` with `animation-fill-mode: both`.
  - `"sizes come from the spacing scale or an arbitrary value"`: `scroll-fade-6` sets `--scroll-fade-size: calc(var(--spacing) * 6)`; `scroll-fade-[40px]` sets `--scroll-fade-size: 40px`; `scroll-fade-none` sets `--scroll-fade-mask: none`.
  - `"inline fades follow the reading direction"`: `scroll-fade-x` uses `scroll(self inline)`, and a `:dir(rtl)` rule reverses its gradient direction.
  - In `package.test.ts`, the version check becomes `0.2.0`.
- [ ] **Step 2:** Run `pnpm test packages`. Expected: the new tests and the version test FAIL.
- [ ] **Step 3: Implement** in `tailwind.css` a `@theme` block with the eight `--animate-spinner-*` variables and their `@keyframes`, and the scroll-fade utilities. The fade: a `mask-image` linear gradient (transparent, black at the start edge size, black at 100% minus the end edge size, transparent) whose two edge sizes are registered `@property` lengths animated by two scroll-driven animations, one over the first `--scroll-fade-size` of the scroll range (start edge grows from 0) and one over the last (end edge shrinks to 0), so at rest only the far edge fades and at the end only the near one does. Single-edge utilities run only their edge's animation. All of it inside `@supports (animation-timeline: scroll())`. Document every utility in the file's header comment, as the Morph is.
- [ ] **Step 4:** Run `pnpm test packages`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: perceptionui 0.2.0 with spinner animations and scroll-fade`, including the spec and the plan.

### Task 2: Spinner variants

**Files:**
- Modify: `src/registry/perception/ui/spinner.tsx`, `content/docs/components/spinner.mdx`, `registry.json`, `src/registry/registry.test.ts` (the package rule's allow list), `src/app/docs-setup.test.ts` (requiredExamples)
- Create: `spinner-arc.tsx`, `spinner-ticks.tsx`, `spinner-dots.tsx`, `spinner-bars.tsx`, `spinner-pulse.tsx`, `spinner-grid.tsx` in `src/registry/perception/examples/`, and `src/components/docs/customize/spinner.controls.tsx`
- Test: `src/registry/perception/ui/spinner.test.tsx`

**Interfaces:**
- Consumes: Task 1's `animate-spinner-*` utilities.
- Produces: `Spinner({ variant?: "ring" | "arc" | "ticks" | "dots" | "bars" | "pulse" | "grid"; className?: string } & ComponentProps<"svg">)`, exported with `SpinnerOwnProps` for the props table; renders `data-slot="spinner"` and `data-variant`.

- [ ] **Step 1: Write the failing tests:**
  - `"every variant is a 16px status named Loading in the text color"`: for each variant, the rendered root has `role="status"`, `aria-label="Loading"`, `data-variant`, `size-4`, and draws with `currentColor`.
  - `"ring stays the default and turns at 800ms"`: no `variant` renders `data-variant="ring"` with `animate-spin` and `[animation-duration:800ms]`.
  - `"each variant uses its animation, staggered by its step"`: e.g. ticks' eight lines carry `animate-spinner-fade` with delays `-800ms` to `-100ms` in 100ms steps; dots 0, 140, 280ms; bars 0, 120, 240ms; pulse rings 0 and 600ms; grid delays `(row + column) * 110ms`.
  - `"nothing turns or travels with reduced motion"`: ring, arc, bars and pulse carry `motion-reduce:animate-none`, and arc's dash holds a still 30% arc (`motion-reduce:[stroke-dasharray:30_100]`); dots switch to `motion-reduce:animate-spinner-dot-fade`; ticks and grid get `motion-reduce:[animation-duration:...]` at double length.
  - In `registry.test.ts`, the package rule becomes "only Dialog, Alert Dialog, Spinner and Scroll Area depend on the perceptionui package or ship CSS", and a new test requires the spinner item's dependencies to be `["lucide-react", "perceptionui"]` with the CSS import.
- [ ] **Step 2:** Run `pnpm test src/registry`. Expected: FAIL.
- [ ] **Step 3: Implement** the variants from the scratchpad `spinners.tsx` as SVGs in a 24 by 24 viewBox (ring stays Lucide `LoaderCircle`), with the spec's 2px line for ring, arc and ticks. Add the examples (each shows its variant at `size-4`, `size-6` and in a disabled Button with "Loading..."), a Customize panel with a `variant` select whose default renders exactly `spinner-demo.tsx`, a `## Examples` entry per variant, and the manual install step `npm install lucide-react perceptionui` plus the CSS import, as on the Dialog page. Wire registry, index, requiredExamples and controls through the scratchpad scripts.
- [ ] **Step 4:** Run `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`. Expected: all pass.
- [ ] **Step 5: Commit** `feat: Spinner variants`.

### Task 3: Dashed and dotted Separator

**Files:**
- Modify: `src/registry/perception/ui/separator.tsx`, `content/docs/components/separator.mdx`, `registry.json`, `src/app/docs-setup.test.ts`
- Create: `separator-dashed.tsx`, `separator-dotted.tsx` in examples
- Test: `src/registry/perception/ui/separator.test.tsx`

**Interfaces:**
- Produces: `Separator({ variant?: "solid" | "dashed" | "dotted" } & BaseSeparator.Props)`, `data-variant` on the element, `SeparatorOwnProps` exported.

- [ ] **Step 1: Write the failing tests:**
  - `"solid is unchanged"`: no `variant` renders exactly today's classes (`bg-border`, no gradient).
  - `"dashed is 4px on, 3px off, along the line"`: horizontal uses `bg-[repeating-linear-gradient(to_right,var(--color-border)_0_4px,transparent_4px_7px)]` and no `bg-border`; vertical uses `to_bottom`.
  - `"dotted is 1px on, 3px off"`: the same with `0_1px,transparent_1px_4px`.
  - `"a server component can still render it"`: a string `className` still produces a string (existing test, extended to a variant).
- [ ] **Step 2:** Run `pnpm test src/registry/perception/ui/separator`. Expected: FAIL.
- [ ] **Step 3: Implement** with `data-[orientation=...]:` variants for the two gradient directions; add the two examples (a settings list split by a dashed line; a dotted vertical separator in a toolbar row) and their docs entries.
- [ ] **Step 4:** Run `pnpm test`, tsc, eslint. Expected: pass.
- [ ] **Step 5: Commit** `feat: dashed and dotted Separator`.

### Task 4: Circular Progress

**Files:**
- Modify: `src/registry/perception/ui/progress.tsx`, `content/docs/components/progress.mdx`, `registry.json`, `src/app/docs-setup.test.ts`
- Create: `progress-circular.tsx` in examples
- Test: `src/registry/perception/ui/progress.test.tsx` (or `.dom.test.tsx` if it needs a DOM)

**Interfaces:**
- Produces: `Progress({ variant?: "bar" | "circular" } & BaseProgress.Root.Props)`, `ProgressOwnProps` exported; the circular SVG has `data-slot="progress-circle"` with track `data-slot="progress-circle-track"` and indicator `data-slot="progress-circle-indicator"`.

- [ ] **Step 1: Write the failing tests:**
  - `"the bar is still the default"`: no `variant` renders `progress-track` and no circle.
  - `"circular draws a 40px ring at the value"`: `variant="circular" value={66}` renders a `size-10` ring, a 3px `text-muted` track and a `text-primary` indicator with `pathLength="100"`, `stroke-linecap="round"` and `stroke-dashoffset` `34`; children render centred over it.
  - `"the ring follows a custom range and stays in bounds"`: `value={3} max={5}` gives dashoffset `40`; `value={140}` gives `0`; `value={-5}` gives `100`.
  - `"an unknown amount turns a quarter arc, still with reduced motion"`: `value={null}` gives dashoffset `75`, `animate-spin` at `[animation-duration:1000ms]` and `motion-reduce:animate-none`.
  - `"the value animates over 500ms like the bar"`: indicator has `transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none`.
- [ ] **Step 2:** Run the test file. Expected: FAIL.
- [ ] **Step 3: Implement** inside `Progress`: for `circular`, render Base UI's Root (so `role="progressbar"` and the values stay Base UI's) with a relative `inline-grid place-items-center` box, the SVG filling it, and children in the same grid cell. Compute the percentage from the `value`, `min` (default 0) and `max` (default 100) props, clamped to 0 to 100. Example: three rings (24%, 66% with `<ProgressValue />` inside, and indeterminate), each named with `aria-label`.
- [ ] **Step 4:** Run `pnpm test`, tsc, eslint. Expected: pass.
- [ ] **Step 5: Commit** `feat: circular Progress`.

### Task 5: Scroll Area fades

**Files:**
- Modify: `src/registry/perception/ui/scroll-area.tsx`, `src/registry/perception/examples/scroll-area-horizontal.tsx` (`fade="horizontal"`), `content/docs/components/scroll-area.mdx`, `registry.json`, `src/app/docs-setup.test.ts`
- Create: `scroll-area-no-fade.tsx` in examples
- Test: `src/registry/perception/ui/scroll-area.test.tsx` (and its dom test if present)

**Interfaces:**
- Consumes: Task 1's `scroll-fade` and `scroll-fade-x`.
- Produces: `ScrollArea({ fade?: "vertical" | "horizontal" | "none" } & BaseScrollArea.Root.Props)`, `ScrollAreaOwnProps` exported.

- [ ] **Step 1: Write the failing tests:**
  - `"the viewport fades vertically by default"`: viewport has `scroll-fade`; `fade="horizontal"` gives `scroll-fade-x`; `fade="none"` gives neither.
  - `"the focus ring sits on the root, outside the fade"`: the viewport has no `focus-visible:ring*` or `focus-visible:outline-ring`; the root has `has-[[data-slot=scroll-area-viewport]:focus-visible]:outline-ring` and the matching `ring-2 ring-ring/20`, with the root's `outline-1 -outline-offset-1 outline-transparent`.
  - Registry: the scroll-area item depends on `["@base-ui/react@1.9.0", "perceptionui"]` with the CSS import.
- [ ] **Step 2:** Run the scroll-area tests. Expected: FAIL.
- [ ] **Step 3: Implement**; the no-fade example is the tag list with `fade="none"`. Docs: a `fade` row in the props table via `ScrollAreaOwnProps`, a sentence on Firefox, and the manual install with the package and CSS import.
- [ ] **Step 4:** Run `pnpm test`, tsc, eslint. Expected: pass.
- [ ] **Step 5: Commit** `feat: Scroll Area fades its edges`.

### Task 6: Scroll Fade page and polish pass

**Files:**
- Create: `content/docs/utilities/scroll-fade.mdx`, `scroll-fade-demo.tsx`, `scroll-fade-horizontal.tsx`, `scroll-fade-edges.tsx`, `scroll-fade-overflow.tsx` in examples
- Modify: `content/docs/utilities/meta.json` (`["morph", "scroll-fade"]`), `src/app/docs-setup.test.ts` (the Utilities test and a Scroll Fade page describe), `content/docs/installation.mdx` (the package now also brings spinner animations and scroll-fade), `registry.json`

- [ ] **Step 1: Write the failing tests:** the Utilities meta lists both pages; the Scroll Fade page has title, one-line description, the demo, headings `Installation`, `Usage`, `Examples`, `Notes` in order; Usage names every utility from Task 1's list; Installation shows `npm install perceptionui` and the import.
- [ ] **Step 2:** Run `pnpm test src/app`. Expected: FAIL.
- [ ] **Step 3: Implement** the page and examples (shadcn's four: a 12-item list, a horizontal tag row, `-t`/`-b`/`-s`/`-e` edges, and three items that fit and so don't fade). Notes cover the mask dissolving content, wrapper for backgrounds and borders, Firefox, and RTL.
- [ ] **Step 4: Polish pass** in the browser, both themes and 375px: every spinner variant in the docs, a dashed and a dotted separator in both orientations, the circular ring at 0, 66, 100 and unknown, Scroll Area and the utilities page fading only where there's more to scroll (and not at all when content fits), keyboard focus on a Scroll Area, reduced motion, and the console. Then `pnpm build`.
- [ ] **Step 5: Commit** `docs: Scroll Fade page` and any polish fixes as `fix: polish pass on the indicators`.
