# Docs Foundation Implementation Plan (Plan 1 of 2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the PerceptionUI docs at `/docs` (Fumadocs, Base UI edition, fully themed), move the site's colors onto shadcn's standard token names with a `.dark` class, and build a shadcn-format registry served at `/r/<name>.json`, proven with a real `utils` item.

**Architecture:** The site keeps `data-theme` as its theme source of truth and also sets a `dark` class, so components written for shadcn projects and Fumadocs' own styles follow the same toggle. Colors are declared once under shadcn names (`--background`, `--primary`, ...) mapped to the existing OKLCH scales; Fumadocs' `shadcn.css` bridge maps its `--color-fd-*` variables onto those names, so the docs need no colors of their own. Registry sources live in `src/registry/`, are listed in a root `registry.json`, and are compiled by `shadcn build` into `public/r/` before every `next build`.

**Tech Stack:** Next.js 16.5.1 (App Router, `cacheComponents`, `partialPrefetching`), React 19.3.1, Tailwind CSS 4.3.3, Fumadocs 16.20.3 (`fumadocs-core`, `fumadocs-ui@npm:@fumadocs/base-ui`, `fumadocs-mdx` 16.1.1), shadcn CLI 4.24.1, Vitest 4 (node environment), pnpm.

**Spec:** `docs/superpowers/specs/2026-12-10-component-docs-design.md` (approved). This plan covers its docs-site, color-token, theme and registry parts. The Dialog prototype round and Plan 2 (Dialog plus the component-page machinery: `ComponentPreview`, Code tab, Customize panel, install tabs, API tables, Copy page) follow it.

**Branch:** create `feat/docs-foundation` from `fix/deferred-minors` (which holds five unmerged fixes this work builds on).

## Global Constraints

- Read the relevant guide in `node_modules/next/dist/docs/` before using any Next API (AGENTS.md: this Next differs from training data).
- Colors are OKLCH only; no hex, rgb or hsl in `src/app/globals.css`.
- One theme system: `<html data-theme>` stays the source of truth, dark by default, light only when chosen; the inline head script sets it before paint. Fumadocs' `next-themes` provider is disabled (`<RootProvider theme={{ enabled: false }}>`) and its theme switch is not rendered.
- Components and docs use shadcn's token names and the `.dark` class; nothing new may use `data-theme` selectors.
- No Fumadocs color preset (`neutral.css`, `purple.css`, ...) is imported; only `fumadocs-ui/css/shadcn.css` and `fumadocs-ui/css/preset.css`.
- Every text pairing introduced must pass WCAG AA (4.5:1), body text 7:1, and be covered in `src/brand/tokens.test.ts`.
- Every animation keeps a `prefers-reduced-motion` path.
- If Fumadocs conflicts with `cacheComponents` or `partialPrefetching`: first turn off the conflicting Next option; then switch from the Base UI edition to stock `fumadocs-ui`. Leaving Fumadocs is not the implementer's call: stop and ask.
- Keep green after every task: `pnpm test`, `npx tsc --noEmit`, `pnpm exec eslint src`, `pnpm build`.

## Review Focus

1. **Reload on `/docs` in light theme**: no flash of dark; sidebar, search dialog, table of contents and code blocks all render light, and switching back to dark recolors every Fumadocs surface. (Task 3, browser verification step.)
2. **Search** (`⌘K` / `Ctrl K`, and the search button): opens, finds "Installation", is keyboard-operable, and its focus ring is visible in both themes. (Task 3, browser verification step.)
3. **Narrow viewport (375px)**: the docs sidebar opens as a drawer, the theme toggle stays reachable, and its hit area is at least 40px. (Task 3, browser verification step.)
4. **Reduced motion**: with `prefers-reduced-motion: reduce`, the docs sidebar drawer and search dialog do not slide or scale. (Task 3, browser verification step; if Fumadocs animates regardless, add a reduced-motion override in `globals.css`.)
5. **Clean checkout build** (as on Vercel): `public/r/` is git-ignored, and `pnpm build` from a clean tree regenerates it before Next builds, with no network access needed by `shadcn build`. (Task 4, test step 1 plus verification.)

---

### Task 1: The theme also sets the `dark` class

**Files:**
- Modify: `src/brand/theme.ts`
- Modify: `src/app/globals.css:3` (the `dark` custom variant)
- Test: `src/brand/theme.test.ts`
- Add (commit only): `docs/superpowers/specs/2026-12-10-component-docs-design.md`, `docs/superpowers/plans/2026-12-10-docs-foundation.md`

**Interfaces:**
- Produces: after the head script or `applyTheme(theme)` runs, `<html>` has `data-theme="<theme>"` **and** the class `dark` exactly when the theme is dark. Tailwind's `dark:` variant matches `.dark` (`@custom-variant dark (&:where(.dark, .dark *));`).

- [ ] **Step 1: Write the failing tests** (extend the existing stub document with a `classList` that records state)

```ts
// stub: documentElement gets classList: { toggle(name, force) } backed by a Set
test("script adds the dark class for dark", () => {
  run({ getItem: () => null });
  expect(classes.has("dark")).toBe(true);
});
test("script leaves the dark class off for light", () => {
  run({ getItem: () => "light" });
  expect(classes.has("dark")).toBe(false);
});
test("script survives throwing storage with the dark class on", () => { /* getItem throws */
  expect(classes.has("dark")).toBe(true);
});
test("applyTheme switches the class with the attribute", () => {
  // stub globalThis.document / localStorage / requestAnimationFrame
  applyTheme("light"); expect(classes.has("dark")).toBe(false); expect(dataset.theme).toBe("light");
  applyTheme("dark");  expect(classes.has("dark")).toBe(true);  expect(dataset.theme).toBe("dark");
});
test("dark variant follows the class", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  expect(css).toContain("@custom-variant dark (&:where(.dark, .dark *));");
});
```

Keep the existing "script is small enough to inline" test (`< 300` characters).

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test src/brand/theme.test.ts`
Expected: the four new class tests and the variant test FAIL; existing tests PASS.

- [ ] **Step 3: Implement** in `src/brand/theme.ts`: the inline `themeScript` also calls `document.documentElement.classList.toggle("dark", t === "dark")`; `applyTheme(theme: Theme): void` does the same. Change the custom variant in `globals.css` to `.dark`. The `data-theme` token blocks in `globals.css` stay keyed on `data-theme`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm test`
Expected: all PASS (script still under 300 characters).

- [ ] **Step 5: Commit**

```bash
git add src/brand/theme.ts src/brand/theme.test.ts src/app/globals.css docs/superpowers/specs/2026-12-10-component-docs-design.md docs/superpowers/plans/2026-12-10-docs-foundation.md
git commit -m "feat: theme sets the dark class alongside data-theme"
```

---

### Task 2: Colors under shadcn's token names

**Files:**
- Modify: `src/app/globals.css` (the `:root, [data-theme="dark"]` block, the `[data-theme="light"]` block, the `@theme inline` block, `body`, `:focus-visible`)
- Modify: `src/app/page.tsx`, `src/components/brand/theme-toggle.tsx`, and any other file using the old role utilities (find them with `grep -rnE "(bg|text|border|ring|outline)-(bg|surface|raised|fg|muted|subtle|accent|accent-hover|on-accent|accent-fg|accent-tint|focus)\b" src`)
- Test: `src/brand/tokens.test.ts`, plus any markup test that asserts old class names

**Interfaces:**
- Consumes: Task 1's `.dark` variant.
- Produces: CSS variables and Tailwind colors (`bg-*`, `text-*`, `border-*`, ...) named:
  - shadcn: `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `border`, `input`, `ring`, `sidebar`, `sidebar-foreground`, `sidebar-primary`, `sidebar-primary-foreground`, `sidebar-accent`, `sidebar-accent-foreground`, `sidebar-border`, `sidebar-ring`
  - PerceptionUI extras: `primary-hover`, `brand` (brand-colored text), `brand-tint` (brand chip background), `subtle`, `logo-front`, `logo-back`
  - The old role names (`bg`, `surface`, `raised`, `fg`, `on-accent`, `accent-fg`, `accent-tint`, `accent-hover`, `focus`) no longer exist.

**Values** (scale steps are the existing `--color-neutral-*` / `--color-acid-*`):

| Token | Dark | Light |
|---|---|---|
| background | neutral-950 | neutral-100 |
| foreground, card-foreground, popover-foreground, secondary-foreground, accent-foreground, sidebar-foreground, sidebar-accent-foreground | neutral-100 | neutral-950 |
| card | neutral-900 | neutral-50 |
| popover | neutral-800 | `oklch(1 0 0)` |
| primary, sidebar-primary | acid-200 | `oklch(0.71 0.177 125)` |
| primary-hover | `oklch(0.85 0.214 125)` | `oklch(0.77 0.177 125)` |
| primary-foreground, sidebar-primary-foreground | neutral-950 | neutral-950 |
| secondary, accent, sidebar-accent | neutral-800 | neutral-200 |
| muted | neutral-900 | neutral-200 |
| muted-foreground | neutral-400 | neutral-600 |
| subtle | neutral-500 | neutral-500 |
| destructive | `oklch(0.64 0.215 25)` | `oklch(0.54 0.215 25)` |
| border, sidebar-border | `oklch(1 0 0 / 0.09)` | `oklch(0 0 0 / 0.08)` |
| input | `oklch(1 0 0 / 0.15)` | `oklch(0 0 0 / 0.14)` |
| ring, sidebar-ring | `oklch(1 0 0 / 0.55)` | `oklch(0 0 0 / 0.5)` |
| sidebar | neutral-950 | neutral-100 |
| brand | acid-200 | `oklch(0.505 0.127 125)` |
| brand-tint | `oklch(0.235 0.036 125)` | `oklch(0.945 0.045 125)` |
| logo-front | `oklch(0.55 0.006 125)` | neutral-950 |
| logo-back | acid-200 | `oklch(0.71 0.177 125)` |

Usage migration: `text-fg` → `text-foreground`, `text-muted` → `text-muted-foreground`, `bg-accent` (brand fill) → `bg-primary`, `bg-accent-tint` → `bg-brand-tint`, `text-accent-fg` → `text-brand`, `bg-raised` (hover surface) → `bg-accent`, `var(--bg)`/`var(--fg)`/`var(--focus)` in `globals.css` → `var(--background)`/`var(--foreground)`/`var(--ring)`. `logo-front` / `logo-back` keep their names.

- [ ] **Step 1: Write the failing tests** in `src/brand/tokens.test.ts`. The resolver follows `var(--x)` references to scale steps (and, if any token references another token in the same block, through that token too).

```ts
const SHADCN = ["background","foreground","card","card-foreground","popover","popover-foreground","primary","primary-foreground","secondary","secondary-foreground","muted","muted-foreground","accent","accent-foreground","destructive","border","input","ring","sidebar","sidebar-foreground","sidebar-primary","sidebar-primary-foreground","sidebar-accent","sidebar-accent-foreground","sidebar-border","sidebar-ring"];
const EXTRAS = ["primary-hover","brand","brand-tint","subtle","logo-front","logo-back"];
const RETIRED = ["bg","surface","raised","fg","on-accent","accent-fg","accent-tint","accent-hover","focus"];

describe.each(["dark","light"] as const)("%s theme", (theme) => {
  test("defines every shadcn and PerceptionUI token", () => { /* each name in SHADCN and EXTRAS is defined */ });
  test("retired role names are gone", () => { /* none of RETIRED defined */ });
  test("body text reaches AAA", () => {
    for (const ground of ["background","card","popover","secondary","accent"])
      expect(contrastRatio(t.foreground, t[ground])).toBeGreaterThanOrEqual(7);
  });
  test("muted text passes AA on every surface", () => {
    for (const ground of ["background","card","popover","muted","accent"])
      expect(contrastRatio(t["muted-foreground"], t[ground])).toBeGreaterThanOrEqual(4.5);
  });
  test("button label passes at rest and on hover", () => {
    expect(contrastRatio(t["primary-foreground"], t.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["primary-foreground"], t["primary-hover"])).toBeGreaterThanOrEqual(4.5);
  });
  test("brand and destructive text pass AA", () => {
    expect(contrastRatio(t.brand, t.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.brand, t["brand-tint"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.destructive, t.background)).toBeGreaterThanOrEqual(4.5);
  });
  test("logo layers separate", () => {
    expect(contrastRatio(t["logo-front"], t["logo-back"])).toBeGreaterThanOrEqual(3);
  });
});
test("Tailwind exposes every token as a color", () => { /* @theme inline has --color-<name>: var(--<name>) for SHADCN and EXTRAS */ });
```

Keep the existing "no hex values" and "22 scale steps at hue 125" tests.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test src/brand/tokens.test.ts`
Expected: FAIL on missing shadcn tokens and present retired names.

- [ ] **Step 3: Implement** the values table in both theme blocks of `globals.css`, the `@theme inline` mapping, and the usage migration across `src/`. Update any markup test asserting old class names.

- [ ] **Step 4: Run tests and checks**

Run: `pnpm test && npx tsc --noEmit && pnpm exec eslint src`
Expected: all PASS. Then confirm `grep -rnE "(bg|text)-(fg|accent-fg|accent-tint|on-accent|raised|surface)\b|var\(--(bg|fg|focus)\)" src` prints nothing.

- [ ] **Step 5: Verify the homepage looks unchanged** in the browser at `http://localhost:3000` in dark and light (chip, highlighted word, toggle hover, focus ring, logo).

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "refactor: colors under shadcn token names with PerceptionUI extras"
```

---

### Task 3: Fumadocs at `/docs`

**Files:**
- Modify: `package.json` (deps: `fumadocs-core@16.20.3`, `fumadocs-ui@npm:@fumadocs/base-ui@16.20.3`, `fumadocs-mdx@16.1.1`, `@types/mdx`; plus any peer the install requires)
- Modify: `next.config.ts` (wrap with `createMDX()` from `fumadocs-mdx/next`; convert to ESM `.mjs` only if the TS config fails to load)
- Create: `source.config.ts` (Fumadocs MDX config, docs collection at `content/docs`)
- Create: `src/lib/source.ts` (exports `source`, the Fumadocs loader with `baseUrl: "/docs"`)
- Create: `src/lib/layout.shared.tsx` (exports `baseOptions(): BaseLayoutProps`)
- Create: `src/components/mdx.tsx` (exports `getMDXComponents(components?)` merging `fumadocs-ui/mdx` defaults)
- Create: `src/app/docs/layout.tsx`, `src/app/docs/[[...slug]]/page.tsx`, `src/app/api/search/route.ts`
- Create: `content/docs/index.mdx` (Introduction), `content/docs/installation.mdx`, `content/docs/meta.json`
- Modify: `src/app/layout.tsx` (wrap body content in `RootProvider` from `fumadocs-ui/provider/next` with `theme={{ enabled: false }}`)
- Modify: `src/app/globals.css` (after `@import "tailwindcss"`: `@import "fumadocs-ui/css/shadcn.css";` then `@import "fumadocs-ui/css/preset.css";`; add `@source` for the Fumadocs UI package if its classes are not picked up)
- Modify: `src/app/page.tsx` (a "Docs" link to `/docs` in the header, beside the theme toggle)
- Test: `src/lib/layout.shared.test.tsx`, `src/app/docs-setup.test.ts`, `src/app/page.test.tsx`

**Interfaces:**
- Consumes: Task 2's shadcn tokens (Fumadocs reads them through `shadcn.css`); `Logo` and `ThemeToggle` from `src/components/brand/`.
- Produces: `/docs` (Introduction) and `/docs/installation`, statically generated; `source` (for Plan 2's pages); `getMDXComponents` (Plan 2 adds `ComponentPreview` and friends to it); `baseOptions()`.

Follow the Fumadocs manual installation for Next.js (`https://www.fumadocs.dev/docs/manual-installation/next`) and the installed packages' type definitions for exact imports; `fumadocs-mdx` 16 exposes `defineDocs` from `fumadocs-mdx/macro` and `createMDX` from `fumadocs-mdx/next`.

- [ ] **Step 1: Compatibility spike first.** Install the packages, wire the minimum (`source.config.ts`, `source.ts`, docs layout and page, one MDX file), and run `pnpm build`.
Expected: build succeeds and lists `/docs` as prerendered. If it fails because of `cacheComponents` or `partialPrefetching`, apply the fallback order in Global Constraints and record which option was turned off in the ledger.

- [ ] **Step 2: Write the failing tests**

```ts
// src/lib/layout.shared.test.tsx
test("docs layout hides Fumadocs' theme switch", () => {
  expect(baseOptions().themeSwitch?.enabled).toBe(false);
});
test("docs nav shows the PerceptionUI logo and links home", () => {
  const html = renderToStaticMarkup(<>{baseOptions().nav?.title}</>);
  expect(html).toContain("perceptionui");
  expect(baseOptions().nav?.url ?? "/").toBe("/");
});
test("docs nav carries the site's theme toggle", () => {
  const custom = baseOptions().links?.find((item) => item.type === "custom");
  expect(custom?.secondary).toBe(true);
  const html = renderToStaticMarkup(<>{custom && "children" in custom ? custom.children : null}</>);
  expect(html).toContain("Switch to light theme");
});

// src/app/docs-setup.test.ts
test("docs use the shadcn bridge and no Fumadocs color preset", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  expect(css).toMatch(/@import "tailwindcss";[\s\S]*@import "fumadocs-ui\/css\/shadcn\.css";[\s\S]*@import "fumadocs-ui\/css\/preset\.css";/);
  expect(css).not.toMatch(/fumadocs-ui\/css\/(neutral|black|vitepress|dusk|catppuccin|ocean|purple|solar|emerald|ruby|aspen)\.css/);
});
test("Fumadocs' theme provider is off", () => {
  expect(readFileSync("src/app/layout.tsx", "utf8")).toMatch(/theme=\{\{\s*enabled:\s*false\s*\}\}/);
});
test.each(["index.mdx", "installation.mdx"])("%s has a title and description", (file) => {
  const fm = readFileSync(`content/docs/${file}`, "utf8").match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  expect(fm).toMatch(/^title: .+/m);
  expect(fm).toMatch(/^description: .+/m);
});

// src/app/page.test.tsx (add)
test("homepage header links to the docs", () => {
  expect(renderToStaticMarkup(<Home />)).toContain('href="/docs"');
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `pnpm test`
Expected: the new tests FAIL (missing `baseOptions`, imports, content, link).

- [ ] **Step 4: Implement** the files above.
  - `baseOptions()`: `nav.title` is `<Logo />`; `themeSwitch: { enabled: false }`; `links` contains `{ type: "custom", secondary: true, children: <ThemeToggle /> }` (Fumadocs' `CustomItemType`), so the site's toggle sits where Fumadocs' switch would.
  - Docs page: title, description, body and table of contents from the MDX page; `generateStaticParams` and `generateMetadata` from `source`; unknown slugs call `notFound()`.
  - Search route: Fumadocs' `createFromSource(source)` from `fumadocs-core/search/server`.
  - Content. **Introduction** (`index.mdx`): what PerceptionUI is (copy-paste React components on Base UI and Tailwind CSS that refuse to be boring), its philosophy (notice → organize → interpret; every detail and interaction builds on the last), and that components install with the shadcn CLI. **Installation** (`installation.mdx`): prerequisites (React 19, Tailwind CSS v4, a shadcn-style theme with the standard token names and `.dark` dark mode), the install command form `npx shadcn@latest add https://perceptionui.dev/r/<name>.json`, and the note that each component's page shows its own command. `meta.json` orders Introduction then Installation.
  - Homepage header: a "Docs" text link to `/docs`, using `next/link`, before the theme toggle, 40px minimum hit height.

- [ ] **Step 5: Run tests and checks**

Run: `pnpm test && npx tsc --noEmit && pnpm exec eslint src && pnpm build`
Expected: all PASS; build output lists `/docs`, `/docs/installation` and `/api/search` (static or prerendered as Fumadocs intends).

- [ ] **Step 6: Browser verification** on `pnpm dev` (record results in the ledger):
  1. `/docs` in dark: sidebar, header logo, toggle, TOC, code block all on PerceptionUI colors; no Fumadocs theme switch anywhere.
  2. Toggle to light, reload `/docs`: no dark flash; every Fumadocs surface (sidebar, search dialog, TOC, code block) is light; toggle back recolors them all. (Review Focus 1)
  3. `⌘K` / `Ctrl K` and the search button open search; typing "install" finds Installation; arrow keys and Enter navigate; focus ring visible in both themes. (Review Focus 2)
  4. At 375px wide: sidebar opens as a drawer; theme toggle reachable; toggle hit area ≥ 40px. (Review Focus 3)
  5. With reduced motion emulated: drawer and search dialog don't slide or scale; if they do, add a `@media (prefers-reduced-motion: reduce)` override in `globals.css` and re-check. (Review Focus 4)
  6. Console clean on `/`, `/docs`, `/docs/installation`. Homepage still renders as before plus the Docs link.

- [ ] **Step 7: Commit**

```bash
git add package.json pnpm-lock.yaml next.config.* source.config.ts content src
git commit -m "feat: Fumadocs docs at /docs in the PerceptionUI theme"
```

---

### Task 4: Registry pipeline with the `utils` item

**Files:**
- Modify: `package.json` (devDep `shadcn@4.24.1`; deps `clsx`, `tailwind-merge`; scripts `"registry:build": "shadcn build -o public/r"` and `"prebuild": "pnpm registry:build"`)
- Modify: `.gitignore` (add `/public/r`)
- Create: `registry.json` (repo root)
- Create: `src/registry/lib/utils.ts`
- Test: `src/registry/registry.test.ts`

**Interfaces:**
- Produces:
  - `cn(...inputs: ClassValue[]): string` in `src/registry/lib/utils.ts` (clsx then tailwind-merge), importable on the site as `@/registry/lib/utils`.
  - `registry.json`: `$schema: "https://ui.shadcn.com/schema/registry.json"`, `name: "perceptionui"`, `homepage: "https://perceptionui.dev"`, `items: [ { name: "utils", type: "registry:lib", dependencies: ["clsx", "tailwind-merge"], files: [{ path: "src/registry/lib/utils.ts", type: "registry:lib" }] } ]`.
  - Built JSON at `public/r/<name>.json`, served at `/r/<name>.json`. Plan 2 adds `registry:ui` and `registry:example` items that list `utils` in `registryDependencies` as `https://perceptionui.dev/r/utils.json`.

- [ ] **Step 1: Write the failing tests**

```ts
import { registrySchema, registryItemSchema } from "shadcn/schema";

test("registry.json is a valid shadcn registry", () => {
  expect(() => registrySchema.parse(JSON.parse(readFileSync("registry.json", "utf8")))).not.toThrow();
});
test("every registry file exists", () => { /* each items[].files[].path exists on disk */ });
test("cn merges conflicting Tailwind classes and drops falsy ones", () => {
  expect(cn("px-2", false && "hidden", "px-4", undefined)).toBe("px-4");
  expect(cn("text-muted-foreground", "text-foreground")).toBe("text-foreground");
});
test("built items match their source files exactly", () => {
  const out = mkdtempSync(join(tmpdir(), "registry-"));
  execFileSync("pnpm", ["exec", "shadcn", "build", "-o", out], { stdio: "pipe" });
  const item = registryItemSchema.parse(JSON.parse(readFileSync(join(out, "utils.json"), "utf8")));
  expect(item.dependencies).toEqual(expect.arrayContaining(["clsx", "tailwind-merge"]));
  expect(item.files?.[0].content).toBe(readFileSync("src/registry/lib/utils.ts", "utf8"));
}, 60_000);
test("built registry output is not committed", () => {
  expect(readFileSync(".gitignore", "utf8")).toMatch(/^\/public\/r$/m);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test src/registry/registry.test.ts`
Expected: FAIL (no `registry.json`, no `cn`, no gitignore line).

- [ ] **Step 3: Implement** the files and scripts above.

- [ ] **Step 4: Run tests and checks**

Run: `pnpm test && npx tsc --noEmit && pnpm exec eslint src`
Expected: all PASS.

- [ ] **Step 5: Clean-tree build** (Review Focus 5)

Run: `rm -rf public/r .next && pnpm build`
Expected: `prebuild` runs `shadcn build`, `public/r/utils.json` exists, Next build succeeds, and `git status --short` shows no `public/r` files. Then `pnpm start` and `curl -s localhost:3000/r/utils.json | head -c 200` returns the item JSON (stop the server afterwards).

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml .gitignore registry.json src/registry
git commit -m "feat: shadcn registry pipeline with the utils item"
```
