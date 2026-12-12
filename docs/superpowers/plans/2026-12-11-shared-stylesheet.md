# Shared Stylesheet Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the Dialog's Morph into a publishable `perceptionui` package (`perceptionui/tailwind.css`) as Tailwind utilities, restyle the Dialog with Tailwind classes only, and document the Morph under a new Utilities docs section.

**Architecture:** A pnpm workspace package at `packages/perceptionui/` holds one CSS file of Tailwind v4 `@utility` rules (`morph`, `morph-surface`, `morph-content`) driven by `--morph-*` variables. The site imports it from `globals.css` exactly as a user would. `dialog.tsx` measures the trigger, writes the variables, and carries everything else as classes; `dialog.css` is deleted.

**Tech Stack:** Next.js 16.5 (cacheComponents), Tailwind CSS 4.3 (`compile` from `tailwindcss` for tests), Base UI 1.9.0, Fumadocs 16, Vitest 4 (node + happy-dom), pnpm workspaces, shadcn CLI 4.24.1.

**Spec:** `docs/superpowers/specs/2026-12-11-shared-stylesheet-design.md` (approved 2026-12-11, MIT). Parent: `docs/superpowers/specs/2026-12-11-dialog-design.md`.

## Global Constraints

- Motion values are fixed: enter 380ms, exit 380ms, ease `cubic-bezier(0.32, 0.72, 0, 1)`, backdrop black at 0.6 with `blur(4px)`, radius 16px. Content fades in over 0.55 x enter after 0.4 x enter; on exit content and shadow fade over 0.4 x exit with no delay, the trigger color layer over 0.5 x exit. Reduced motion: 150ms opacity fade, nothing moves, no clip.
- Package: name `perceptionui`, version `0.1.0`, license MIT, `exports: { "./tailwind.css": "./tailwind.css" }`, `files: ["tailwind.css", "README.md", "LICENSE"]`, `peerDependencies: { "tailwindcss": ">=4.1" }`. No JavaScript in the package.
- The package references no site tokens: only `--morph-*` and `--tw-*` custom properties.
- Utility names: `morph` (popup), `morph-surface` (clipped layer), `morph-content` (content and shadow). Variables: `--morph-x`, `--morph-y`, `--morph-w`, `--morph-h`, `--morph-radius`, `--morph-from`, `--morph-duration-enter`, `--morph-duration-exit`, `--morph-ease`, `--morph-surface-radius`.
- State attributes: Base UI's `data-starting-style` / `data-ending-style`, plus `data-morph="trigger" | "none"` set by the component.
- `className` on `DialogContent` must keep winning, and the close button's hover must keep easing (`transition-[background-color,color]` 150ms).
- No em dash, en dash or ellipsis character anywhere (the existing `src/punctuation.test.ts` scans `src`, `content`, `docs`, `registry.json`; extend it to `packages`).
- Icons are Lucide only; no inline SVG outside the brand marks (`src/icons.test.ts`).
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push.

## Review Focus

1. A `className` on `DialogContent` that sets width, position or padding (command-palette style `top-[20%]`, `max-w-2xl`, `p-0`) must win over the Morph: the utilities set no layout properties at rest. Pinned in Task 2.
2. Reduced motion with a nested dialog open: the parent must not step back or move. Pinned in Task 3 (motion-reduce classes) and checked in the browser in Task 6.
3. A project without the site's tokens or Tailwind translate classes on the popup: the utilities fall back (`var(--tw-translate-x, 0px)`, `var(--morph-from, transparent)`) and reference nothing else. Pinned in Task 2.
4. A trigger removed while the dialog is open still falls back to the centre fade after the variables are renamed. Pinned by keeping `dialog.dom.test.tsx` green in Task 3.
5. The Dialog looks and moves exactly as before (the spec's first anti-goal): computed styles at rest and at the starting frame match a baseline taken before Task 3. Pinned in Task 3 Step 1 and Step 7.

---

### Task 1: Workspace and package skeleton

**Files:**
- Create: `packages/perceptionui/package.json`, `packages/perceptionui/tailwind.css` (header comment only), `packages/perceptionui/README.md`, `packages/perceptionui/LICENSE`, `packages/perceptionui/package.test.ts`
- Modify: `package.json` (name `perceptionui-site`, dependency `"perceptionui": "workspace:*"`), `pnpm-workspace.yaml` (add `packages: ["packages/*"]`), `vitest.config.mts` (include `packages/**/*.test.{ts,tsx}`), `src/app/globals.css` (`@import "perceptionui/tailwind.css";` directly after `@import "tailwindcss";`), `src/punctuation.test.ts` (add `packages` to ROOTS)
- Also commit: the spec and this plan.

**Interfaces:**
- Produces: the resolvable import `perceptionui/tailwind.css` (from the site and from tests via `packages/perceptionui/tailwind.css`).

- [ ] **Step 1: Write the failing tests** in `packages/perceptionui/package.test.ts`:
  - `"the package publishes one stylesheet under the MIT license"`: reads `package.json` and expects `name === "perceptionui"`, `version === "0.1.0"`, `license === "MIT"`, `exports` equal to `{ "./tailwind.css": "./tailwind.css" }`, `files` equal to `["tailwind.css", "README.md", "LICENSE"]`, `peerDependencies.tailwindcss === ">=4.1"`, and no `main`/`module` fields.
  - `"LICENSE is the MIT text"`: the file starts with `MIT License` and contains `Copyright (c) 2026`.
  - `"the site imports the package right after tailwindcss"`: in `src/app/globals.css` the line after `@import "tailwindcss";` is `@import "perceptionui/tailwind.css";`.
  - `"the site depends on the workspace copy"`: root `package.json` has `name === "perceptionui-site"` and `dependencies.perceptionui === "workspace:*"`.
- [ ] **Step 2: Run** `pnpm test packages` - Expected: no test files found (vitest include excludes `packages`), then after the vitest change, 4 failures.
- [ ] **Step 3: Implement** the files above. README: what the package is, the two install lines (`npm install perceptionui`; `@import "perceptionui/tailwind.css";` after `@import "tailwindcss";`), link to `https://perceptionui.dev/docs/utilities/morph`. LICENSE: standard MIT text, `Copyright (c) 2026 Sushant Gandhi` (the git author). Run `pnpm install` so the workspace link exists.
- [ ] **Step 4: Run** `pnpm test` - Expected: all pass (the existing 110 plus 4). Then `pnpm build` - Expected: exit 0 (proves Tailwind resolves the import through the workspace link).
- [ ] **Step 5: Commit** `chore: perceptionui workspace package` (include the spec and this plan).

### Task 2: The Morph utilities

**Files:**
- Modify: `packages/perceptionui/tailwind.css`
- Create: `packages/perceptionui/tailwind.test.ts`

**Interfaces:**
- Consumes: Task 1's file.
- Produces: classes `morph`, `morph-surface`, `morph-content`, reading the variables in Global Constraints. Selector shapes are the builder's call, under two rules: state rules (`[data-morph=...][data-starting-style|data-ending-style]` on the popup or as its ancestor) outrank the rest rules, and the reduced-motion rules match or outrank every state rule.

- [ ] **Step 1: Write the failing tests.** A helper compiles the package file through Tailwind: `compile(readFileSync(".../tailwind.css") + "\n@tailwind utilities;")` from `tailwindcss`, then `build(["morph", "morph-surface", "morph-content"])`. Tests assert on the generated CSS string:
  - `"morph transitions translate, scale and opacity with the tuned timing"`: contains `translate`, `scale`, `opacity` in the transition, `var(--morph-duration-enter, 380ms)`, `var(--morph-duration-exit, 380ms)` on `[data-ending-style]`, and `var(--morph-ease, cubic-bezier(0.32, 0.72, 0, 1))`.
  - `"from a trigger, the popup starts at the trigger's centre"`: a `[data-morph="trigger"]` + `[data-starting-style]` rule sets `translate: calc(var(--tw-translate-x, 0px) + var(--morph-x)) calc(var(--tw-translate-y, 0px) + var(--morph-y))`; the same for `[data-ending-style]`.
  - `"without a trigger, the popup scales and fades from the centre"`: a `[data-morph="none"]` state rule sets `opacity: 0` and `scale: 0.96`.
  - `"the surface clips from the trigger's shape to its own"`: rest `clip-path: inset(0 round var(--morph-surface-radius, 16px))`; trigger state `clip-path: inset(calc(50% - var(--morph-h) / 2) calc(50% - var(--morph-w) / 2) round var(--morph-radius))`; a `::before` with `background: var(--morph-from, transparent)` at opacity 1 in the trigger state, fading over `calc(var(--morph-duration-exit, 380ms) * 0.5)` on exit.
  - `"content arrives late and leaves first"`: rest transition `opacity calc(var(--morph-duration-enter, 380ms) * 0.55)` with delay `calc(var(--morph-duration-enter, 380ms) * 0.4)`; trigger state `opacity: 0`; ending state delay `0s` and duration `calc(var(--morph-duration-exit, 380ms) * 0.4)`; under `data-morph="none"` no transition.
  - `"reduced motion is a 150ms fade with nothing moving"`: an `@media (prefers-reduced-motion: reduce)` block where the popup transitions only `opacity` over 150ms, the surface clip is `inset(0 round var(--morph-surface-radius, 16px))` with no transition, the `::before` is hidden, and content stays at opacity 1.
  - `"reduced motion outranks every Morph state"`: for every selector in a non-media rule that contains `[data-starting-style]` or `[data-ending-style]`, some reduced-motion selector has at least as many attribute selectors (count `[` occurrences).
  - `"the utilities set no layout at rest"` (Review Focus 1): no rule outside a state or media block declares `position`, `top`, `left`, `right`, `bottom`, `inset`, `width`, `height`, `padding`, `margin` or `translate`.
  - `"only morph and tw variables"` (Review Focus 3): every `var(--name` in the source file is `--morph-*` or `--tw-*`.
- [ ] **Step 2: Run** `pnpm test packages/perceptionui/tailwind.test.ts` - Expected: all fail (empty utilities).
- [ ] **Step 3: Implement** the three `@utility` blocks in `tailwind.css`, with a header comment explaining the variables. Port the behaviour from `src/registry/perception/ui/dialog.css` (the `pui-dialog-*` Morph and reduced-motion rules), not its layout.
- [ ] **Step 4: Run** the file, then `pnpm test` - Expected: all pass.
- [ ] **Step 5: Commit** `feat: Morph utilities in perceptionui/tailwind.css`.

### Task 3: Dialog on classes and the Morph utilities

**Files:**
- Modify: `src/registry/perception/ui/dialog.tsx`, `src/registry/perception/ui/dialog.test.tsx`, `src/registry/perception/ui/dialog.dom.test.tsx` (only if a `--dialog-*` name appears)
- Delete: `src/registry/perception/ui/dialog.css`

**Interfaces:**
- Consumes: Task 2's classes and variables.
- Produces: `morphOrigin(trigger: MorphTrigger | null, viewport: { width: number; height: number }): Record<string, string> | null` returning keys `--morph-x`, `--morph-y`, `--morph-w`, `--morph-h`, `--morph-radius`, `--morph-from`; unchanged exports otherwise.

- [ ] **Step 1: Take the baseline** before touching code. On `http://localhost:3000/docs/components/dialog`, in dark and light, record computed styles for the backdrop (background, backdrop-filter, transition), popup (width for each size at 1280px viewport, translate, transition), shell (border-radius, clip-path, background, box-shadow), shadow layer (box-shadow), content padding, close button (size, position, transition) at rest; and popup translate + shell clip-path one frame after opening the demo. Save as JSON in the plan workspace.
- [ ] **Step 2: Write the failing tests** in `dialog.test.tsx` (replace the tests that read `dialog.css`):
  - `"morphOrigin speaks the morph variables"`: for a 100x40 trigger at (10, 20) in a 1000x800 viewport, returns `--morph-x: -440px`, `--morph-y: -360px`, `--morph-w: 100px`, `--morph-h: 40px`, `--morph-radius`, `--morph-from`.
  - `"a zero-size trigger has nothing to grow from"`: `morphOrigin` with a connected 0x0 rect returns `null`.
  - `"the dialog ships no stylesheet"`: `dialog.css` does not exist and `dialog.tsx` has no `.css` import and no `pui-` class.
  - `"the popup, surface and content carry the Morph"`: source contains `morph` on the element with `data-slot="dialog-content"`, `morph-surface` on the clipped layer, `morph-content` on the content, the shadow layer and the close button's wrapper.
  - `"reduced motion keeps a nested parent still"` (Review Focus 2): the popup's classes include `motion-reduce:` overrides that cancel the nested `scale` and `translate`.
  - `"reduced motion shortens the backdrop too"` (the deferred minor this spec resolves): the backdrop's classes include `duration-380` for its fade and `motion-reduce:duration-150`.
  - Keep `"the close button fades with the content but keeps its own hover transition"` with `morph-content` in place of `pui-dialog-content`.
- [ ] **Step 3: Run** `pnpm test src/registry` - Expected: the new tests fail.
- [ ] **Step 4: Implement.** `measureOrigin` measures against `document.documentElement.clientWidth` / `clientHeight`. Everything `dialog.css` did outside the Morph becomes classes on the same elements (backdrop, popup position and sizes, shadow / dark ring, shell background and radius, nested dim `::after`, body scroll, content padding, iOS backdrop fallback). The popup's resting translate uses Tailwind's `-translate-x-1/2 -translate-y-1/2`, so the Morph composes with it. Delete `dialog.css`.
- [ ] **Step 5: Run** `pnpm test` - Expected: all pass, including `dialog.dom.test.tsx` (Review Focus 4).
- [ ] **Step 6: Run** `pnpm exec eslint src` and `npx tsc --noEmit` - Expected: clean.
- [ ] **Step 7: Compare** against the Step 1 baseline in the browser (Review Focus 5) - Expected: every recorded value equal. A difference is a bug unless it's a value the spec changed (variable names, the clientWidth fix); ledger any accepted difference as a ruling.
- [ ] **Step 8: Commit** `refactor: Dialog styled with classes and the Morph utilities`.

### Task 4: Install path

**Files:**
- Modify: `registry.json`, `src/registry/registry.test.ts`, `src/components/docs/docs.test.tsx`, `content/docs/components/dialog.mdx` (Manual tab)

**Interfaces:**
- Consumes: Task 3's single-file Dialog.
- Produces: `public/r/dialog.json` with one file, `dependencies` containing `perceptionui`, and a `css` entry `{ "@import \"perceptionui/tailwind.css\"": {} }`.

- [ ] **Step 1: Write the failing tests:**
  - `registry.test.ts` `"the dialog installs one file and the perceptionui package"`: the `dialog` item's `files` is only `dialog.tsx`; `dependencies` equals `["@base-ui/react@1.9.0", "lucide-react", "perceptionui"]`; `css` has the key `@import "perceptionui/tailwind.css"`.
  - `docs.test.tsx`: replace any `dialog.css` expectation with `"the Manual tab installs perceptionui and adds the import"`: `dialog.mdx`'s Manual tab contains `npm install @base-ui/react@1.9.0 lucide-react perceptionui` and `@import "perceptionui/tailwind.css";`, and `ComponentSource name="dialog"` renders one file.
- [ ] **Step 2: Run** `pnpm test src/registry src/components/docs` - Expected: fail.
- [ ] **Step 3: Implement** the registry entry and the Manual tab (install line, then a CSS code block with the import, then the source).
- [ ] **Step 4: Run** `pnpm test`, then `pnpm build` - Expected: pass, and `public/r/dialog.json` has one file.
- [ ] **Step 5: Verify the CLI.** In a scratch directory under the session scratchpad: a minimal `package.json`, `components.json` (tailwind css `app/globals.css`, aliases `@/components`, `@/lib/utils`), `app/globals.css` containing `@import "tailwindcss";`, and a `tsconfig.json` with the `@/*` path. Run `pnpm dlx shadcn@4.24.1 add <abs path>/public/r/dialog.json --yes`. Expected: `components/ui/dialog.tsx` written, no `dialog.css`, and `app/globals.css` gains `@import "perceptionui/tailwind.css";`. Because `perceptionui` isn't published yet, the dependency install may fail: if it does, rerun against a copy of `dialog.json` without `perceptionui` in `dependencies` to observe the CSS step alone, and ledger the result. If the CLI does not add the import, ledger a ruling and add a line to the CLI tab telling the user to add it.
- [ ] **Step 6: Commit** `feat: Dialog installs the perceptionui package`.

### Task 5: Utilities docs and the Morph page

**Files:**
- Create: `content/docs/utilities/meta.json` (`{ "title": "Utilities", "pages": ["morph"] }`), `content/docs/utilities/morph.mdx`
- Modify: `content/docs/meta.json` (pages `["index", "installation", "components", "utilities"]`), `content/docs/installation.mdx` (package step), `src/app/docs-setup.test.ts`

- [ ] **Step 1: Write the failing tests** in `docs-setup.test.ts`, describe `"the Morph page"`:
  - the docs tree has a "Utilities" folder after "Components" containing "Morph";
  - `morph.mdx` has frontmatter title `Morph` and a one-line description, `<ComponentPreview name="dialog-demo" />`, and headings in order: Installation, Usage, Variables, Notes;
  - the Usage section names `morph`, `morph-surface`, `morph-content`; the Variables section names all ten variables from Global Constraints;
  - `installation.mdx` contains `npm install perceptionui` and `@import "perceptionui/tailwind.css";`.
- [ ] **Step 2: Run** `pnpm test src/app/docs-setup.test.ts` - Expected: fail.
- [ ] **Step 3: Write the pages.** Morph page in the scroll-fade format: description "Grow an element out of whatever opened it, and shrink it back."; Installation (npm block + CSS block); Usage (class table: Class, Goes on, Styles); Variables (Variable, Meaning, Default); Notes (set the variables from the trigger's rect on open and close, `data-morph="none"` gives the centre fade, reduced motion is automatic, `className` utilities win because the Morph sets no layout).
- [ ] **Step 4: Run** `pnpm test`, then `pnpm build` - Expected: pass; `/docs/utilities/morph` listed as static (○).
- [ ] **Step 5: Commit** `feat: Utilities docs with the Morph page`.

### Task 6: Browser pass

**Files:** fixes only, wherever the pass finds them.

- [ ] **Step 1:** On `/docs/components/dialog` and `/docs/utilities/morph`, in dark and light: open and close every example (demo, destructive, nested, scroll, controlled); Customize sizes, close button and outside click; frame-sample enter and exit; nested step-back and dim; Esc and focus return.
- [ ] **Step 2:** Reduced motion (force the media rule): popup fades in 150ms, backdrop 150ms, nested parent stays still (Review Focus 2).
- [ ] **Step 3:** 375px width: stacked footer, 44px targets, 16px input text. Then a `className` override (`top-[20%] max-w-2xl p-0`) on the popup in devtools wins (Review Focus 1).
- [ ] **Step 4:** Console clean on both pages; theme reset to dark, viewport to desktop.
- [ ] **Step 5:** `pnpm test`, `pnpm exec eslint src packages`, `npx tsc --noEmit`, `pnpm build` - Expected: all clean. Commit any fixes as `fix: shared stylesheet polish pass`.
