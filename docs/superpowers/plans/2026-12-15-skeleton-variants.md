# Skeleton Variants Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `Skeleton` gets `variant` pulse (default), wave or shimmer, a `SkeletonGroup` sets one variant for a loading screen and numbers its bones for Wave, and every variant reads equally in dark and light.

**Architecture:** Two keyframes go in the `perceptionui/tailwind.css` package (`skeleton-breathe`, `skeleton-shimmer`), exposed as three Tailwind animations. Pulse and Wave animate an `after:` overlay of the text color; Shimmer animates a viewport-fixed gradient on the bone. `SkeletonGroup` passes its variant through context and, after each render, writes `--skeleton-index` on its wave skeletons in document order.

**Tech Stack:** React 19, Tailwind v4.3, Vitest 4 (happy-dom for DOM tests), the shadcn registry.

**Spec:** `docs/superpowers/specs/2026-12-15-skeleton-variants-design.md`

## Global Constraints

- Values, verbatim from the spec: pulse 2s; wave 1.8s and 40ms per bone; shimmer 1.8s per sweep and a 420px band; curve `cubic-bezier(0.4, 0, 0.6, 1)` for all three; breath peak 7% of the text color in both themes; shimmer gleam 7% of the text color in dark, 60% white in light.
- Bones use `bg-accent` (was `bg-muted`).
- Reduced motion: every variant stands still, with no band left on the bone.
- Theme strengths use Tailwind's `dark:` variant, never `data-theme`.
- The package stays at 0.2.0 (unpublished); Skeleton depends on it like Spinner.
- No em dash, en dash, ellipsis character or curly quotes anywhere (the punctuation test).

## Review Focus

1. A skeleton inside a Card in dark mode: visible (accent differs from card), where today it matches the card exactly. Test in Task 2.
2. Reduced motion with Shimmer: no gradient at all, so no band frozen at the viewport's left edge. Test in Task 2.
3. A wave group whose rows change after mount (a list that grows): new bones are numbered too, in reading order. Test in Task 2.
4. A `Skeleton` with its own `variant` inside a group: its own wins. Test in Task 2.
5. A `ref` passed to `SkeletonGroup`: still receives the element while the group numbers bones. Test in Task 2.

---

### Task 1: Skeleton animations in the package

**Files:**
- Modify: `packages/perceptionui/tailwind.css` (a new `@theme` block after the spinner animations)
- Test: `packages/perceptionui/tailwind.test.ts`
- Commit with it: the spec and this plan.

**Interfaces:**
- Produces: utilities `animate-skeleton-breathe` (`skeleton-breathe 2000ms cubic-bezier(0.4, 0, 0.6, 1) infinite`), `animate-skeleton-wave` (`skeleton-breathe 1800ms cubic-bezier(0.4, 0, 0.6, 1) infinite`), `animate-skeleton-shimmer` (`skeleton-shimmer 1800ms cubic-bezier(0.4, 0, 0.6, 1) infinite`). Keyframes: `skeleton-breathe` holds opacity 0 at both ends and 1 at 50%; `skeleton-shimmer` moves `background-position` from `-420px 0` to `100vw 0`. No CSS variables inside either keyframe (the package's "only its own variables" test).

- [ ] **Step 1: Write the failing test** in the `describe("spinner animations and scroll-fade")` block: add the three animations to the built class list and a test `"each skeleton animation ships its keyframes and timing"` that expects `--animate-skeleton-breathe: skeleton-breathe 2000ms cubic-bezier(0.4, 0, 0.6, 1) infinite;`, the wave and shimmer lines likewise, `.animate-skeleton-breathe {`, `@keyframes skeleton-breathe {` and `@keyframes skeleton-shimmer {`, and that the shimmer keyframe body contains `-420px 0` and `100vw 0`.
- [ ] **Step 2: Run** `pnpm test packages` - Expected: FAIL on the new test.
- [ ] **Step 3: Add the `@theme` block** with a comment naming the three utilities and saying Skeleton sets the band's size, colors and reduced motion.
- [ ] **Step 4: Run** `pnpm test packages` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Skeleton animations in the perceptionui package` with the spec and plan.

### Task 2: Skeleton variants and SkeletonGroup

**Files:**
- Modify: `src/registry/perception/ui/skeleton.tsx`, `registry.json` (skeleton item), `src/registry/registry.test.ts` (`packageUsers` gains `"skeleton"`)
- Test: `src/registry/perception/ui/skeleton.test.tsx`, new `src/registry/perception/ui/skeleton.dom.test.tsx`

**Interfaces:**
- Consumes: Task 1's three utilities.
- Produces: `export type SkeletonVariant = "pulse" | "wave" | "shimmer"`; `export interface SkeletonOwnProps { variant?: SkeletonVariant }`; `export interface SkeletonGroupOwnProps { variant?: SkeletonVariant }` (default `"pulse"`); `Skeleton(props: SkeletonOwnProps & ComponentProps<"div">)` with `data-variant`; `SkeletonGroup(props: SkeletonGroupOwnProps & ComponentProps<"div">)` with `data-slot="skeleton-group"`, `aria-busy="true"` (overridable). Registry item: dependencies `["perceptionui"]`, css `{"@import \"perceptionui/tailwind.css\"": {}}`.

Class sets the tests pin (the base is `relative overflow-hidden rounded-md bg-accent`):
- pulse and wave: `after:absolute after:inset-0 after:rounded-[inherit] after:bg-foreground/7 after:opacity-0`, plus `motion-safe:after:animate-skeleton-breathe` (pulse) or `motion-safe:after:animate-skeleton-wave after:[animation-delay:calc(var(--skeleton-index,0)*40ms_-_60s)]` (wave; the underscores are the spaces `calc()` needs around the minus).
- shimmer: `[--skeleton-gleam:color-mix(in_oklch,white_60%,transparent)] dark:[--skeleton-gleam:color-mix(in_oklch,var(--color-foreground)_7%,transparent)] bg-fixed bg-no-repeat bg-size-[420px_100%] motion-safe:bg-[linear-gradient(90deg,transparent,var(--skeleton-gleam),transparent)] motion-safe:animate-skeleton-shimmer`.

- [ ] **Step 1: Update and write the static tests** in `skeleton.test.tsx`:
  - Rename the first test to `"a skeleton is an accent block that breathes only when motion is allowed"`: classes contain `rounded-md`, `bg-accent`, the pulse overlay set and `motion-safe:after:animate-skeleton-breathe`; not `bg-muted`, not `animate-pulse`.
  - `"wave lags each bone by its place in the reading order"`: `variant="wave"` gives the wave set and `data-variant="wave"`.
  - `"shimmer's band only exists while motion is allowed, white in light and the text color in dark"`: the shimmer set; no class starting `bg-[linear-gradient` without `motion-safe:` (Review Focus 2).
  - `"in dark mode a bone shows on a card"`: with `themeColors` from `src/brand/theme-colors.ts`, `contrastRatio(dark.accent, dark.card)` > 1.1 and `dark.accent` differs from `dark.card` (Review Focus 1).
  - `"the skeleton installs one file and the perceptionui package"`: registry item dependencies `["perceptionui"]` and the css import.
  - Keep the screen-reader, className and site-token tests; `className="absolute"` must replace `relative`.
- [ ] **Step 2: Write the DOM tests** in `skeleton.dom.test.tsx` (pragma `// @vitest-environment happy-dom`, unmount roots in `afterEach`):
  - `"a group sets the variant of the skeletons inside it, and a skeleton's own variant wins"` (Review Focus 4).
  - `"a wave group numbers its skeletons in reading order, including ones added later"`: render 3, check `--skeleton-index` 0, 1, 2 on `style`; rerender with 5, check 0 to 4 (Review Focus 3).
  - `"a pulse group writes no indexes"`.
  - `"a ref on the group still gets its element"` (Review Focus 5).
  - `"a group is busy and holds whatever layout its className gives it"`: `aria-busy="true"`, `data-slot="skeleton-group"`, className applied.
- [ ] **Step 3: Run** `pnpm test src/registry/perception/ui/skeleton src/registry/registry.test` - Expected: FAIL on the new and renamed tests.
- [ ] **Step 4: Implement** in `skeleton.tsx`: a context for the group's variant; `Skeleton` resolves `variant ?? group ?? "pulse"`; `SkeletonGroup` numbers `[data-slot=skeleton][data-variant=wave]` descendants in an effect that runs after every render, and composes the user's `ref` with its own. Update the registry item and `packageUsers`. Doc comments on both props.
- [ ] **Step 5: Run** the same command - Expected: PASS. Then `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src` - Expected: all clean.
- [ ] **Step 6: Commit** `feat: Skeleton variants pulse, wave and shimmer, with SkeletonGroup`.

### Task 3: Docs

**Files:**
- Modify: `content/docs/components/skeleton.mdx`, `src/app/docs-setup.test.ts`, `registry.json`, `src/components/docs/registry-index.tsx`, `src/components/docs/customize/controls-index.ts`
- Create: `src/components/docs/customize/skeleton.controls.tsx`, `src/registry/perception/examples/skeleton-wave.tsx`, `src/registry/perception/examples/skeleton-shimmer.tsx`

**Interfaces:**
- Consumes: Task 2's `Skeleton`, `SkeletonGroup`, `SkeletonOwnProps`, `SkeletonGroupOwnProps`.

- [ ] **Step 1: Write the failing docs test** in `docs-setup.test.ts`: the skeleton example list gains `"skeleton-wave"` and `"skeleton-shimmer"`; a test `"the Skeleton page installs the package and names Shimmer's two costs"` expects in Installation `npm install perceptionui` and `@import "perceptionui/tailwind.css";`, and in the page `repaints` and `iOS Safari`; and the demo preview carries `controls="skeleton"`.
- [ ] **Step 2: Run** `pnpm test src/app/docs-setup src/registry/registry.test` - Expected: FAIL.
- [ ] **Step 3: Build the docs:**
  - **Panel:** a `variant` select (`pulse`, `wave`, `shimmer`, default `pulse`) that at defaults renders exactly `skeleton-demo.tsx`; its code rewrite wraps the demo in `SkeletonGroup` with the chosen variant.
  - **`skeleton-wave`:** a 6-row loading list (avatar plus two lines) in `<SkeletonGroup variant="wave">`.
  - **`skeleton-shimmer`:** the card example in `<SkeletonGroup variant="shimmer">`.
  - **Registry and index:** entries for both examples.
  - **MDX:**
    - Installation copies Spinner's Manual steps (`npm install perceptionui`, the CSS import).
    - Composition shows `SkeletonGroup > Skeleton`.
    - New Wave and Shimmer sections; Shimmer's text names both costs (repaints every bone on every frame, so prefer Pulse or Wave on very long lists; iOS Safari ignores `background-attachment: fixed`, so each bone sweeps on its own there).
    - API reference: `PropsTable` for `SkeletonOwnProps` and `SkeletonGroupOwnProps`.
    - Accessibility: the group sets `aria-busy`, and all three stand still with reduced motion.
- [ ] **Step 4: Run** the same command, then `pnpm test`, `tsc`, `eslint` - Expected: all clean.
- [ ] **Step 5: Commit** `docs: Skeleton variants, Wave and Shimmer examples`.

### Task 4: Polish pass and build

- [ ] **Step 1:** In the browser, on `/docs/components/skeleton`, in dark and light:
  - every example and the Customize panel's three variants animate;
  - freeze them (`document.getAnimations()`, paused at 50%): bones in the Card example show in dark, and the breath and band are visible in both themes;
  - check at 375px;
  - the Code tab follows the panel;
  - the console is clean.
- [ ] **Step 2:** Run `pnpm build` - Expected: exit 0, `/docs/components/skeleton` prerendered.
- [ ] **Step 3:** Commit any fixes as `fix: Skeleton variants polish pass`.
