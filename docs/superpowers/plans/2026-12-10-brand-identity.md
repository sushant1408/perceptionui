# PerceptionUI Brand Identity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship PerceptionUI's brand in the Next.js app: Acid + neutral OKLCH tokens with dark-default/light themes, a static and animated `Logo`, favicon, Apple icon and social image, replacing the starter page and the `/proto` prototype.

**Architecture:** Tokens live in `src/app/globals.css` (scales in `@theme`, role variables per `data-theme`, exposed through `@theme inline`). Theme is a `data-theme` attribute on `<html>`, defaulting to dark, set before paint by an inline script. Logo geometry lives in one TS module that both the React components and the image routes draw from; the static mark uses an even-odd path (no masks, no ids).

**Tech Stack:** Next.js 16.5.1 (App Router, `cacheComponents`), React 19.3, Tailwind CSS 4.3, TypeScript, pnpm, Vitest 4 (node environment, `react-dom/server` for markup tests).

**Spec:** `docs/superpowers/specs/2026-12-10-brand-identity-design.md` (logo details: `docs/superpowers/specs/2026-12-10-logo-design.md`)

## Global Constraints

- All colors in CSS are `oklch(...)`; no hex in `globals.css`. Hex is allowed only in image assets (`icon.svg`, `ImageResponse` routes), which can't rely on CSS color support. Use exactly these conversions:
  - ink `oklch(0.165 0.005 125)` = `#0e0f0c`
  - gray `oklch(0.55 0.006 125)` = `#71726e`
  - Acid `oklch(0.9 0.224 125)` = `#bcf610`
  - paper `oklch(0.962 0.006 125)` = `#f1f3ef`
  - lime `oklch(0.71 0.177 125)` = `#89b307`
- No purple, no gradients as accent.
- Bright Acid is never text or a thin shape on a light background.
- Dark is the default theme regardless of OS setting; light only when `localStorage.theme === "light"`.
- Focus rings are neutral (white 55% on dark, black 50% on light), never Acid.
- Logo geometry (viewBox 0 0 100 100): back rect x=36 y=14 w=50 h=50 r=13; front rect x=14 y=36 w=50 h=50 r=13 with window circle (50,50) r=10.
- Motion: every animation has a `prefers-reduced-motion` path; hover effects gated to `(hover: hover) and (pointer: fine)`.
- Read the relevant guide in `node_modules/next/dist/docs/` before using a Next API (per `AGENTS.md`).
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Storage unavailable** (Safari with storage blocked, privacy modes): `localStorage` access throws. The theme script and toggle must not crash; the page stays dark and the toggle still flips the theme for the session. → Task 3 tests.
2. **Garbage stored value** (`localStorage.theme = "blue"` or `"Light"`): treat as dark, don't write `data-theme="blue"`. → Task 3 tests.
3. **Two logos on one page** (nav lockup + hero): the animated mark's mask ids must be unique, or the second mark loses its window. → Task 4 test.
4. **Token drift**: someone edits a role value later and silently breaks contrast. The contrast test reads the shipped `globals.css`, not a copy. → Task 2 tests.
5. **Reduced motion** on the hero: no entrance, no parallax, and the mark must still be fully visible (no base `opacity: 0` waiting for an animation). → Task 5 test.

---

### Task 1: Branch, docs and test runner

**Files:**
- Create: `vitest.config.mts`, `src/brand/sanity.test.ts`
- Modify: `package.json` (add `vitest@^4` dev dependency, `"test": "vitest run"` script)
- Commit: `docs/superpowers/specs/*`, `docs/superpowers/plans/2026-12-10-brand-identity.md`

**Interfaces:**
- Produces: `pnpm test` runs Vitest in the `node` environment with the `@/*` → `src/*` alias.

- [ ] **Step 1: Create the branch** from `chore/local-preview`: `git switch -c feat/brand-identity`. Leave `src/app/proto/` uncommitted (Task 6 deletes it).
- [ ] **Step 2: Install Vitest 4** (Node here is 24.2; Vitest 5 needs 24.15+): `pnpm add -D vitest@^4`. Add `"test": "vitest run"` to scripts.
- [ ] **Step 3: Write `vitest.config.mts`** with `test.environment: "node"`, `test.include: ["src/**/*.test.{ts,tsx}"]`, and `resolve.alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }`.
- [ ] **Step 4: Write a sanity test** `src/brand/sanity.test.ts`: `expect(1 + 1).toBe(2)`.
- [ ] **Step 5: Run** `pnpm test`. Expected: 1 passed. Delete the sanity test.
- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml vitest.config.mts docs/superpowers
git commit -m "chore: add vitest and brand identity spec and plan"
```

---

### Task 2: Color tokens and contrast test

**Files:**
- Create: `src/brand/contrast.ts`, `src/brand/tokens.test.ts`
- Modify: `src/app/globals.css` (replace entirely)

**Interfaces:**
- Produces (Tailwind utilities later tasks use): colors `acid-{50...950}`, `neutral-{50...950}`, `white`, `black`, and roles `bg`, `surface`, `raised`, `border`, `fg`, `muted`, `subtle`, `accent`, `accent-hover`, `on-accent`, `accent-fg`, `accent-tint`, `focus`, `logo-front`, `logo-back` (e.g. `bg-bg`, `text-fg`, `bg-accent`, `text-accent-fg`, `outline-focus`, `fill-logo-back`). CSS variables of the same names prefixed `--color-`. A `dark:` variant keyed to `[data-theme=dark]`.
- Produces: `oklchToSrgb(l: number, c: number, h: number): [number, number, number]` (gamma-encoded, clamped 0-1) and `contrastRatio(a: Oklch, b: Oklch): number` where `type Oklch = { l: number; c: number; h: number }`; `parseOklch(value: string): Oklch` (accepts an optional `/ alpha` and ignores it; throws on anything that isn't `oklch(...)`).

- [ ] **Step 1: Write the failing tests** in `src/brand/tokens.test.ts`. Read `src/app/globals.css` with `fs`, extract the declarations of the `:root, [data-theme="dark"]` block and the `[data-theme="light"]` block, and resolve `var(--color-...)` references against the `@theme` scale.

```ts
test("contrastRatio matches known pairs", () => {
  expect(contrastRatio(parseOklch("oklch(1 0 0)"), parseOklch("oklch(0 0 0)"))).toBeCloseTo(21, 0);
  expect(contrastRatio(parseOklch("oklch(0.9 0.224 125)"), parseOklch("oklch(0.165 0.005 125)"))).toBeCloseTo(14.95, 1);
});
test.each(["dark", "light"])("%s theme text pairs pass WCAG AA", (theme) => {
  const t = roles(theme);
  expect(contrastRatio(t.fg, t.bg)).toBeGreaterThanOrEqual(7);
  expect(contrastRatio(t.muted, t.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(t["accent-fg"], t.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(t["on-accent"], t.accent)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(t["accent-fg"], t["accent-tint"])).toBeGreaterThanOrEqual(4.5);
});
test("logo layers separate in both themes", () => {
  expect(contrastRatio(roles("dark")["logo-front"], roles("dark")["logo-back"])).toBeGreaterThanOrEqual(3);
  expect(contrastRatio(roles("light")["logo-front"], roles("light")["logo-back"])).toBeGreaterThanOrEqual(3);
});
test("no hex colors in globals.css", () => {
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
});
test("every scale step keeps hue 125", () => {
  for (const v of scaleValues()) expect(parseOklch(v).h).toBe(125);
});
```

- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL (module `@/brand/contrast` not found).
- [ ] **Step 3: Implement `src/brand/contrast.ts`**: OKLCH → OKLab → linear sRGB (Björn Ottosson's matrices), clamp, WCAG relative luminance, `(L1 + 0.05) / (L2 + 0.05)`.
- [ ] **Step 4: Replace `src/app/globals.css`** with:
  - `@import "tailwindcss";`
  - `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`
  - `@theme`: `--color-*: initial;` then `--color-white: oklch(1 0 0)`, `--color-black: oklch(0 0 0)`, and the Acid and neutral scales exactly as the spec's Scales table; `--font-sans: var(--font-geist-sans)`, `--font-mono: var(--font-geist-mono)`.
  - `:root, [data-theme="dark"]` and `[data-theme="light"]` blocks with the role values exactly as the spec's Roles table, plus `--logo-front` / `--logo-back` from the spec's Logo section, and `color-scheme: dark` / `light` respectively. Roles reference scale steps via `var(--color-neutral-950)` etc. where the spec names a step; literal `oklch()` where it gives a value. Border and focus use alpha: `oklch(1 0 0 / 0.09)`, `oklch(1 0 0 / 0.55)`, `oklch(0 0 0 / 0.08)`, `oklch(0 0 0 / 0.5)`.
  - `@theme inline` mapping each role to `--color-<role>` (role variable names in the blocks: `--bg`, `--surface`, `--raised`, `--border`, `--fg`, `--muted`, `--subtle`, `--accent`, `--accent-hover`, `--on-accent`, `--accent-fg`, `--accent-tint`, `--focus`, `--logo-front`, `--logo-back`).
  - `body { background: var(--bg); color: var(--fg); font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }` and `:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }`.
  - `[data-theme-switching] * { transition: none !important; }` (used by Task 3).
- [ ] **Step 5: Run** `pnpm test`. Expected: all pass. If a pair fails, fix the value in `globals.css` by moving L only and note it in the commit message.
- [ ] **Step 6: Run** `pnpm build`. Expected: succeeds (the starter page loses its zinc colors; Task 6 rewrites it).
- [ ] **Step 7: Commit** `git add src/brand src/app/globals.css && git commit -m "feat: add acid and neutral oklch tokens with dark and light roles"`

---

### Task 3: Theme script and toggle

Read `node_modules/next/dist/docs/app/api-reference/file-conventions/layout.md` first.

**Files:**
- Create: `src/brand/theme.ts`, `src/brand/theme.test.ts`, `src/components/brand/theme-toggle.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Produces: `type Theme = "dark" | "light"`; `THEME_STORAGE_KEY = "theme"`; `resolveTheme(stored: string | null): Theme` (`"light"` only for exactly `"light"`); `themeScript: string` (self-contained IIFE source for the inline `<script>`); `applyTheme(theme: Theme): void` (sets `document.documentElement.dataset.theme`, persists to storage inside try/catch, sets `data-theme-switching` on `<html>` and removes it on the next animation frame pair).
- Produces: `<ThemeToggle />` client component (no props).

- [ ] **Step 1: Write the failing tests** in `src/brand/theme.test.ts`. For `themeScript`, run it with `new Function("document", "localStorage", themeScript)` against a stub `document = { documentElement: { dataset: {} } }`.

```ts
test.each([[null, "dark"], ["dark", "dark"], ["light", "light"], ["Light", "dark"], ["blue", "dark"]])(
  "resolveTheme(%s) is %s", (stored, expected) => expect(resolveTheme(stored)).toBe(expected));
test("script applies stored light", () => { run({ getItem: () => "light" }); expect(doc.documentElement.dataset.theme).toBe("light"); });
test("script keeps dark for garbage", () => { run({ getItem: () => "blue" }); expect(doc.documentElement.dataset.theme).toBe("dark"); });
test("script survives storage that throws", () => {
  expect(() => run({ getItem: () => { throw new Error("SecurityError"); } })).not.toThrow();
  expect(doc.documentElement.dataset.theme).toBe("dark");
});
```

- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `src/brand/theme.ts`.** `themeScript` must reference only `document` and `localStorage` globals, wrap storage access in try/catch, and stay under 300 characters.
- [ ] **Step 4: Run** `pnpm test`. Expected: pass.
- [ ] **Step 5: Update `src/app/layout.tsx`**: `<html lang="en" data-theme="dark" suppressHydrationWarning className={...font vars...}>`, `<head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>`. Metadata: `metadataBase: new URL("https://perceptionui.dev")`, `title: { default: "PerceptionUI", template: "%s · PerceptionUI" }`, `description: "Components that refuse to be boring. Copy-paste React components built on Base UI and Tailwind."`.
- [ ] **Step 6: Implement `<ThemeToggle />`** (`"use client"`): a `<button type="button" aria-label="Toggle color theme">` rendering both a sun and a moon inline SVG icon; which one shows is pure CSS (`[data-theme=light]` shows the moon, otherwise the sun), so the server render is always correct and no state or effect is needed. On click: read `document.documentElement.dataset.theme`, call `applyTheme` with the other value. 40×40 hit area, `touch-action: manipulation`, `active:scale-[0.97]`, hover color change gated by Tailwind's `hover:`.
- [ ] **Step 7: Verify in the browser** (`pnpm dev`, `http://localhost:3000`): page loads dark; click toggle → light, no color transitions ripple; reload → stays light with no dark flash; run `localStorage.theme = "blue"` and reload → dark; `pnpm exec eslint src` clean.
- [ ] **Step 8: Commit** `git add src/brand/theme* src/components/brand/theme-toggle.tsx src/app/layout.tsx && git commit -m "feat: dark-default theme with prepaint script and toggle"`

---

### Task 4: Logo geometry and static components

**Files:**
- Create: `src/components/brand/logo-geometry.ts`, `src/components/brand/logo.tsx`, `src/components/brand/logo.test.tsx`

**Interfaces:**
- Produces: `LOGO = { viewBox: "0 0 100 100", back: { x: 36, y: 14 }, front: { x: 14, y: 36 }, size: 50, radius: 13, window: { cx: 50, cy: 50, r: 10 } } as const`.
- Produces: `frontLayerPath(): string` (rounded rect plus window circle, for `fill-rule="evenodd"`), `logoSvg(colors: { front: string; back: string }, px?: number): string` (complete standalone SVG markup, `xmlns` included, default px 100).
- Produces: `<LogoMark size?: number = 24, className?: string, title?: string />` (server component; decorative `aria-hidden` unless `title`, then `role="img"` + `aria-label`; fills `var(--color-logo-front)` / `var(--color-logo-back)`), `<Logo size?: number = 22, className?: string />` (mark + "perceptionui" wordmark text, Geist semibold, `tracking-[-0.045em]`).

- [ ] **Step 1: Write the failing tests** in `src/components/brand/logo.test.tsx` using `renderToStaticMarkup` from `react-dom/server`.

```ts
test("front layer path is rect with window hole", () => {
  expect(frontLayerPath()).toBe(
    "M27 36H51A13 13 0 0 1 64 49V73A13 13 0 0 1 51 86H27A13 13 0 0 1 14 73V49A13 13 0 0 1 27 36Z" +
    "M40 50A10 10 0 1 0 60 50A10 10 0 1 0 40 50Z");
});
test("logoSvg is standalone with the given colors", () => {
  const svg = logoSvg({ front: "#71726e", back: "#bcf610" }, 32);
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toContain('width="32"');
  expect(svg).toContain('<rect x="36" y="14" width="50" height="50" rx="13" fill="#bcf610"');
  expect(svg).toContain('fill-rule="evenodd"');
  expect(svg).toContain('fill="#71726e"');
});
test("LogoMark is decorative by default and labelled with title", () => {
  expect(renderToStaticMarkup(<LogoMark />)).toContain('aria-hidden="true"');
  const labelled = renderToStaticMarkup(<LogoMark title="PerceptionUI" />);
  expect(labelled).toContain('role="img"');
  expect(labelled).toContain('aria-label="PerceptionUI"');
});
test("LogoMark uses theme variables, not literal colors", () => {
  const html = renderToStaticMarkup(<LogoMark />);
  expect(html).toContain("var(--color-logo-back)");
  expect(html).toContain("var(--color-logo-front)");
});
test("Logo renders the wordmark as text", () => {
  expect(renderToStaticMarkup(<Logo />)).toContain(">perceptionui<");
});
```

- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL (modules not found).
- [ ] **Step 3: Implement `logo-geometry.ts`** (derive the path and markup from `LOGO`; no hardcoded duplicate numbers) **and `logo.tsx`** (draw from `LOGO` and `frontLayerPath()`).
- [ ] **Step 4: Run** `pnpm test`. Expected: pass.
- [ ] **Step 5: Commit** `git add src/components/brand/logo* && git commit -m "feat: static logo mark and lockup from shared geometry"`

---

### Task 5: Animated hero logo

Load `/emil-animations` before writing motion code.

**Files:**
- Create: `src/components/brand/logo-animated.tsx`
- Modify: `src/components/brand/logo.test.tsx`

**Interfaces:**
- Consumes: `LOGO` (Task 4). It draws the front layer as a masked `<rect>` rather than `frontLayerPath()`, because the window has to animate on its own.
- Produces: `<LogoAnimated size?: number = 160, className?: string />` (`"use client"`, decorative, `aria-hidden`).

Behavior (exact values from the logo decision):
- Structure: back `<rect>` in a group; front `<rect>` in a group with `mask` whose black window `<circle>` is its own element so it can scale. Mask id from `useId()`; masks sit on unmoving wrapper groups so parallax doesn't drag the mask.
- Entrance (WAAPI, on mount): back 650ms delay 150ms from 12px top-right offset, opacity 0 → 1; front 650ms delay 330ms from 12px bottom-left; both `cubic-bezier(0.32, 0.72, 0, 1)`; window scale 0.15 → 1, 550ms, delay 850ms, `cubic-bezier(0.34, 1.56, 0.64, 1)`, `transform-box: fill-box; transform-origin: center`. Use `fill: "backwards"` so the at-rest render (no animation) is the final, fully visible state.
- Parallax: only when `matchMedia("(hover: hover) and (pointer: fine)")` matches; pointer position over the element normalized to −1...1 moves front ±2.5 and back ∓2 viewBox units via CSS `transform` transition 300ms ease-out; on leave return over 500ms.
- Reduced motion (`prefers-reduced-motion: reduce`, checked in the effect, also listening for changes): no entrance, no parallax.

- [ ] **Step 1: Write the failing tests** (append to `logo.test.tsx`):

```ts
test("two animated logos get distinct mask ids", () => {
  const html = renderToStaticMarkup(<><LogoAnimated /><LogoAnimated /></>);
  const ids = [...html.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
  expect(ids).toHaveLength(2);
  expect(new Set(ids).size).toBe(2);
  for (const id of ids) expect(html).toContain(`url(#${id})`);
});
test("server render is the visible rest state", () => {
  const html = renderToStaticMarkup(<LogoAnimated />);
  expect(html).not.toMatch(/opacity:\s*0/);
  expect(html).toContain('aria-hidden="true"');
});
```

`useId()` returns strings containing `:` or `«»`; escape nothing, but confirm `url(#id)` resolves in the browser in Step 5.

- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `logo-animated.tsx`.**
- [ ] **Step 4: Run** `pnpm test`. Expected: pass.
- [ ] **Step 5: Verify in the browser** on a scratch render (Task 6's page, or temporarily in `page.tsx`): entrance plays once; the window opens last; parallax follows the cursor; macOS "Reduce motion" on → static and fully visible; console clean.
- [ ] **Step 6: Commit** `git add src/components/brand && git commit -m "feat: animated hero logo with parallax and reduced-motion path"`

---

### Task 6: Icons, social image, page and cleanup

Read `node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/app-icons.md` and `opengraph-image.md` first.

**Files:**
- Create: `src/app/icon.svg`, `src/app/apple-icon.tsx`, `src/app/opengraph-image.tsx`, `src/app/brand-assets.test.ts`
- Modify: `src/app/page.tsx` (replace entirely), `package.json` (add `geist` dev dependency for the OG font)
- Delete: `src/app/favicon.ico`, `src/app/proto/`, `public/{file,globe,next,vercel,window}.svg`

**Interfaces:**
- Consumes: `logoSvg`, `LOGO` (Task 4); `Logo`, `LogoAnimated`, `ThemeToggle` (Tasks 3-5); role utilities (Task 2).

- [ ] **Step 1: Write the failing tests** in `src/app/brand-assets.test.ts`:

```ts
test("icon.svg matches the shared geometry and switches with the browser theme", () => {
  const svg = readFileSync("src/app/icon.svg", "utf8");
  expect(svg).toContain('x="36" y="14" width="50" height="50" rx="13"');
  expect(svg).toContain(frontLayerPath());
  expect(svg).toContain("prefers-color-scheme: light");
  for (const hex of ["#71726e", "#bcf610", "#0e0f0c", "#89b307"]) expect(svg.toLowerCase()).toContain(hex);
});
test("starter assets are gone", () => {
  for (const f of ["src/app/favicon.ico", "public/next.svg", "public/vercel.svg"]) expect(existsSync(f)).toBe(false);
  expect(existsSync("src/app/proto")).toBe(false);
});
```

- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL.
- [ ] **Step 3: Write `src/app/icon.svg`**: the mark with dark colors (front `#71726e`, back `#bcf610`) by default, and a `<style>` `@media (prefers-color-scheme: light)` swapping to front `#0e0f0c`, back `#89b307` via classes. Front layer is the `frontLayerPath()` string with `fill-rule="evenodd"`.
- [ ] **Step 4: Write `src/app/apple-icon.tsx`**: `size = { width: 180, height: 180 }`, `contentType = "image/png"`; `ImageResponse` with a full-bleed `#0e0f0c` background and an `<img>` of `logoSvg({ front: "#71726e", back: "#bcf610" }, 120)` as a `data:image/svg+xml` URI, centered.
- [ ] **Step 5: Write `src/app/opengraph-image.tsx`**: `size = { width: 1200, height: 630 }`, `alt = "PerceptionUI: components that refuse to be boring"`; `#0e0f0c` background, the mark (200px) and "perceptionui" in Geist SemiBold at 96px with −0.045em tracking in `#f1f3ef`, and the line "Components that refuse to be boring." in `#bcf610`. Font: `pnpm add -D geist`, then `ls node_modules/geist/dist/fonts/geist-sans/` and load the SemiBold `.ttf` (or `.otf`) with `readFile(join(process.cwd(), ...))`; satori can't read `.woff2`.
- [ ] **Step 6: Replace `src/app/page.tsx`**: a header with `<Logo />` and `<ThemeToggle />`; a hero with `<LogoAnimated />`, a chip (`bg-accent-tint text-accent-fg`, "New: animated backgrounds"), `<h1>` "Components that <span class="text-accent-fg">refuse</span> to be boring." (`text-balance`, tight negative tracking), a `text-muted` paragraph capped at 65ch, one primary link-button "Browse components" (`bg-accent text-on-accent hover:bg-accent-hover`, `href="#"` for now), and one ghost link "Read the docs". Role utilities only, no raw scale steps.
- [ ] **Step 7: Delete** the starter assets and `src/app/proto/`.
- [ ] **Step 8: Run** `pnpm test`, `pnpm exec eslint src`, `npx tsc --noEmit`, `pnpm build`. Expected: all pass; the build lists `/icon.svg`, `/apple-icon`, `/opengraph-image` as static.
- [ ] **Step 9: Verify in the browser**: tab favicon shows the mark (check both macOS appearances); `http://localhost:3000/apple-icon` and `/opengraph-image` render correctly; the page in dark and light matches the palette mockup; tab through: toggle and both CTAs show neutral focus rings; `rg -n "proto" src` returns nothing.
- [ ] **Step 10: Commit** `git add -A src public package.json pnpm-lock.yaml && git commit -m "feat: brand icons, social image and branded home page"`
