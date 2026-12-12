# Dialog and Component Pages Implementation Plan (Plan 2 of 2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the Dialog (Morph) as an installable PerceptionUI component and the component-page machinery that documents it at `/docs/components/dialog`.

**Architecture:** Registry source lives under one style folder, `src/registry/perception/{lib,ui,examples}`, so the shadcn CLI rewrites its imports into the installer's aliases. The Dialog wraps Base UI 1.9.0 and reads the trigger from `onOpenChange`'s `eventDetails.trigger` to drive a CSS-only Morph from measured custom properties. Docs pages name registry items; server components read their source at build time under `"use cache"`, and a client Customize panel drives a per-component playground.

**Tech Stack:** Next.js 16.5.1 (cacheComponents, partialPrefetching), React 19.3, Base UI 1.9.0, Tailwind 4.3, Fumadocs 16.20.3 (Base UI edition) + fumadocs-mdx 16.1.1 (macro API), fumadocs-typescript 5.6.5, shadcn 4.24.1, Vitest 4 (node env).

**Specs:** `docs/superpowers/specs/2026-12-11-dialog-design.md` (the Dialog: motion values, look, API, calls 1-6) and `docs/superpowers/specs/2026-12-10-component-docs-design.md` (page anatomy, tokens, registry, Customize panel). Both approved.

## Global Constraints

- Branch `feat/dialog` (already has `@base-ui/react@1.9.0` in package.json, uncommitted). Do not push.
- Components use shadcn token names and `.dark`; never `data-theme`. Anything beyond utilities ships inside the component's registry item.
- Registry imports: `@/registry/perception/lib/utils`, `@/registry/perception/ui/<name>`, relative imports for sibling files, or packages. Nothing else from `@/`.
- Motion only on `clip-path`, `translate`, `scale`, `opacity`; never `transition: all`; every animation has a `prefers-reduced-motion` path.
- Morph values, verbatim from the Dialog spec: enter 380ms, exit 380ms, `cubic-bezier(0.32, 0.72, 0, 1)`; trigger color fades over 0.7 × enter (exit 0.5 × exit); content fades in after 0.4 × enter over 0.55 × enter, out over 0.4 × exit with no delay; backdrop black 60% with a 4px backdrop blur; nested parent scale 0.96, up 0.75rem, 32% black overlay; reduced motion 150ms opacity.
- No-trigger fallback (spec call 1): scale 0.96 + fade from center, same timing.
- Sizes: `sm` 24rem, `default` 28rem, `lg` 36rem, each capped at `100vw - 2rem`. Radius 16px. Padding 24px (20px on coarse pointers). Close button 32px, hit area 40px (44px coarse).
- Build-time file reads in server components go in a `"use cache"` scope with `cacheLife("max")` (see `node_modules/next/dist/docs/app/api-reference/directives/use-cache.md`), so docs pages stay fully static.
- Every task ends with `pnpm test`, `npx tsc --noEmit` and `pnpm exec eslint src` clean, except the existing `starter assets are gone` test, which fails until Task 7 deletes `src/app/proto`.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Installed into someone else's shadcn project:** the CLI must rewrite `@/registry/perception/...` imports to their aliases and place `dialog.css` next to `dialog.tsx`. Task 1 pins the import rule with a test; Task 2 checks the built item's files and targets.
2. **Trigger removed while open** (delete from inside the dialog): closing must fall back to the center fade, never fly to a stale rectangle. Task 2 tests the pure origin function with a disconnected trigger.
3. **Controlled open with no trigger press:** the dialog must use the fallback, not grow from a zero-size point. Task 2 covers it; Task 3's controlled example shows it.
4. **Nested dialogs:** the parent's Morph values must not be overwritten when the child opens; only `data-nested-dialog-open` styles apply. Task 7's browser pass checks it.
5. **Docs pages stay static** with source reads and type tables: `pnpm build` must list `/docs/components/dialog` as `○` (static). Task 6 checks it.

---

### Task 1: Registry under a style folder

The CLI rewrites `@/registry/<style>/lib/utils` and `@/registry/<style>/ui/*`, but turns today's `@/registry/lib/utils` into `@/components/utils` (read in `@shadcn/registry`'s `transform-import`). Move registry source under `perception/` before any component imports `cn`. Commit the two specs and this plan here.

**Files:**
- Move: `src/registry/lib/utils.ts` → `src/registry/perception/lib/utils.ts`
- Modify: `registry.json`, `src/registry/registry.test.ts`, `src/app/proto/dialog/scene.tsx` (import path only; deleted in Task 7)

**Interfaces:**
- Produces: `cn(...inputs: ClassValue[]): string` at `@/registry/perception/lib/utils`; helper `registryItems()` in the test file reading `registry.json`.

- [ ] **Step 1: Write the failing tests** in `src/registry/registry.test.ts`

```ts
test("registry files live under the perception style folder", () => {
  for (const item of registry().items)
    for (const file of item.files ?? [])
      expect(file.path).toMatch(/^src\/registry\/perception\/(lib|ui|examples)\/[\w.-]+$/);
});

test("registry files import only packages, siblings or perception paths", () => {
  for (const item of registry().items)
    for (const file of item.files ?? []) {
      if (!/\.tsx?$/.test(file.path)) continue;
      const specifiers = [...readFileSync(file.path, "utf8").matchAll(/from\s+["']([^"']+)["']|import\s+["']([^"']+)["']/g)]
        .map((m) => m[1] ?? m[2]);
      for (const s of specifiers)
        if (s.startsWith("@/")) expect(s, `${file.path}: ${s}`).toMatch(/^@\/registry\/perception\/(lib|ui)\//);
    }
});
```
Also change the existing "built items match their source files" assertion's path to `src/registry/perception/lib/utils.ts`.

- [ ] **Step 2: Run** `pnpm test src/registry` - Expected: FAIL on the folder test (path is `src/registry/lib/utils.ts`).
- [ ] **Step 3:** `git mv` the file, update `registry.json`'s path and the proto import.
- [ ] **Step 4: Run** `pnpm test src/registry` - Expected: PASS.
- [ ] **Step 5: Commit** the move plus `docs/superpowers/specs/2026-12-11-dialog-design.md` and this plan: `refactor: registry source under the perception style folder`.

---

### Task 2: The Dialog component

**Files:**
- Create: `src/registry/perception/ui/dialog.tsx`, `src/registry/perception/ui/dialog.css`, `src/registry/perception/ui/dialog.test.tsx`
- Modify: `registry.json`, `src/registry/registry.test.ts`

**Interfaces:**
- Consumes: `cn` (Task 1).
- Produces, from `@/registry/perception/ui/dialog`:
  - `Dialog(props: Dialog.Root.Props)` - `"use client"`; wraps `Dialog.Root`, keeps the trigger from `onOpenChange(open, eventDetails)` (`eventDetails.trigger`) in a context, then calls the user's `onOpenChange`.
  - `DialogTrigger`, `DialogTitle`, `DialogDescription`, `DialogClose` - Base UI parts with PerceptionUI classes and `data-slot` attributes.
  - `DialogHeader`, `DialogFooter` - `div`s (`ComponentProps<"div">`).
  - `DialogContent(props: DialogContentProps)` where
    ```ts
    export interface DialogContentOwnProps {
      /** Width of the dialog: 24rem, 28rem or 36rem, never wider than the viewport minus 2rem. @defaultValue "default" */
      size?: "sm" | "default" | "lg";
      /** Shows the close button in the top-right corner. @defaultValue true */
      showCloseButton?: boolean;
    }
    export type DialogContentProps = DialogContentOwnProps & Dialog.Popup.Props;
    ```
  - `morphOrigin(trigger: MorphTrigger | null, viewport: { width: number; height: number }): Record<string, string> | null` with `type MorphTrigger = { rect: { left: number; top: number; width: number; height: number }; radius: string; background: string; connected: boolean }`. Returns `null` when there is no trigger or it is disconnected (fallback), else `--dialog-dx`, `--dialog-dy`, `--dialog-tw`, `--dialog-th`, `--dialog-tr`, `--dialog-from`.

- [ ] **Step 1: Write failing tests** in `dialog.test.tsx` (node env, `renderToStaticMarkup` for markup):
  - `morphOrigin` with a 110×40 trigger centred at (882, 108) in a 962×817 viewport → `--dialog-dx: "401px"`, `--dialog-dy: "-300.5px"`, `--dialog-tw: "110px"`, `--dialog-th: "40px"`.
  - background `rgba(0, 0, 0, 0)` or `transparent` → `--dialog-from: "var(--accent)"`; an opaque color passes through.
  - `null` trigger → `null`; `connected: false` → `null`.
  - `DialogHeader` / `DialogFooter` markup carries `data-slot="dialog-header"` / `"dialog-footer"` and merges a passed `className` via `cn`.
  - `dialog.css`: sets `--dialog-enter: 380ms` and `--dialog-exit: 380ms`, contains `cubic-bezier(0.32, 0.72, 0, 1)`, `oklch(0 0 0 / 0.6)` and `blur(4px)` and a `@media (prefers-reduced-motion: reduce)` block; contains no `transition: all` and no `transition-property: all`; every `transition` / `transition-property` value names only `clip-path`, `translate`, `scale`, `opacity` (parse the declarations with a regex).
  - `dialog.tsx` imports `./dialog.css`.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui` - Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `dialog.tsx` and `dialog.css`.
  - The Popup gets `data-size`, `data-morph="trigger" | "none"`, and the `morphOrigin` vars as inline style, computed when the dialog opens and again when it starts closing (a closing trigger that is gone switches to `"none"`). Measure from `getBoundingClientRect` and `getComputedStyle` (`borderRadius`, `backgroundColor`) only at those two moments.
  - Port the prototype's Morph rules from `src/app/proto/dialog/proto.css` (`[data-variant="morph"]` blocks, shared backdrop/surface, reduced motion) to class selectors scoped to the component (`.pui-dialog-backdrop`, `.pui-dialog-popup`, `.pui-dialog-content`), with the timings as `--dialog-enter: 380ms; --dialog-exit: 380ms; --dialog-ease: cubic-bezier(0.32, 0.72, 0, 1)` on the popup and backdrop. `[data-morph="none"]` uses scale 0.96 + opacity from center.
  - Surface classes: `bg-popover text-popover-foreground rounded-2xl`, the layered light shadow and the dark 9% ring from the spec's Look section (in the CSS, under `.dark`), content scrolls within `max-h-[calc(100dvh-2rem)]`.
  - Close button: `aria-label="Close"`, 16px X icon (inline SVG, `aria-hidden`), `size-8 rounded-lg`, `before:-inset-1 pointer-coarse:before:-inset-1.5`.
  - Header: `flex flex-col gap-1.5 pr-10` when the close button shows; Title `text-lg font-semibold leading-snug tracking-[-0.01em] text-balance`; Description `text-sm text-muted-foreground text-pretty`.
  - Footer: `mt-6 flex justify-end gap-2 max-sm:flex-col-reverse max-sm:items-stretch`.
  - Backdrop: iOS `position: absolute` under `@supports (-webkit-touch-callout: none)`, as in the prototype.
- [ ] **Step 4: Run** the tests - Expected: PASS.
- [ ] **Step 5: Registry item** - add to `registry.json`:
  ```json
  { "name": "dialog", "type": "registry:ui", "title": "Dialog",
    "description": "A window over the page that grows out of the button that opened it.",
    "dependencies": ["@base-ui/react@1.9.0"],
    "registryDependencies": ["https://perceptionui.dev/r/utils.json"],
    "files": [
      { "path": "src/registry/perception/ui/dialog.tsx", "type": "registry:ui" },
      { "path": "src/registry/perception/ui/dialog.css", "type": "registry:ui" } ] }
  ```
  Extend the "built items match their source files" test to `dialog.json`: both files present, each `content` equal to its source. Run `pnpm test src/registry` - Expected: PASS. If the shadcn build rejects a `.css` file as `registry:ui`, switch that file to `"type": "registry:file"` with `"target": "components/ui/dialog.css"` and ledger the ruling.
- [ ] **Step 6: Commit** `feat: Dialog with the Morph entrance`.

---

### Task 3: Demo and examples

**Files:**
- Create in `src/registry/perception/examples/`: `dialog-demo.tsx` (rename a project; the input's text selected on open on fine pointers via `initialFocus`, as in the prototype), `dialog-destructive.tsx` (delete confirmation with a tinted destructive button `bg-destructive/15 text-destructive hover:bg-destructive/25`), `dialog-nested.tsx` (delete opened from inside rename), `dialog-scroll.tsx` (terms text longer than the viewport), `dialog-controlled.tsx` (opened by a timer-free button outside the dialog via `open`/`onOpenChange` with no `DialogTrigger`, showing the fallback).
- Modify: `registry.json`, `src/registry/registry.test.ts`

**Interfaces:**
- Consumes: the Dialog parts (Task 2).
- Produces: five `registry:example` items named after their files, each `registryDependencies: ["https://perceptionui.dev/r/dialog.json"]`, default export a component with no props.

- [ ] **Step 1: Failing test:** every `registry:example` item has exactly one `.tsx` file under `examples/`, has a default export (`/export default function/`), imports from `@/registry/perception/ui/dialog`, and lists the dialog URL in `registryDependencies`; the five names above are present.
- [ ] **Step 2: Run** - Expected: FAIL (items missing).
- [ ] **Step 3: Write the examples.** Buttons are inline Tailwind (spec call 4): primary `h-10 rounded-[10px] bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:scale-[0.97] transition-[background-color,scale] duration-150 ease-out pointer-coarse:h-11`; ghost the same with `text-foreground hover:bg-accent`. Inputs `text-base pointer-fine:text-sm`, labelled, in a `<form>` where Enter submits. Copy uses real typographic characters.
- [ ] **Step 4: Run** - Expected: PASS. **Step 5: Commit** `feat: Dialog demo and examples`.

---

### Task 4: Preview, Code and install blocks

**Files:**
- Create: `src/components/docs/registry-index.ts`, `src/components/docs/registry-source.ts`, `src/components/docs/component-preview.tsx` (server), `src/components/docs/preview-stage.tsx` (client), `src/components/docs/component-source.tsx` (server), `src/components/docs/docs.test.tsx`
- Modify: `src/components/mdx.tsx`

**Interfaces:**
- Produces:
  - `registryIndex: Record<string, ComponentType>` - every `registry:example` name → `lazy(() => import(...))`.
  - `getItemSource(name: string): Promise<{ path: string; code: string }[]>` - `"use cache"` + `cacheLife("max")`; reads `registry.json` and returns each file's exact text; throws for an unknown name.
  - `<ComponentPreview name: string; replay?: boolean />` - Fumadocs `Tabs` with `Preview` and `Code`. Preview: a full-width stage on `bg-background` with a 1px `border-border` rounded-xl frame, min-height 18rem, the example centered; replay button (`aria-label="Replay"`, 32px, hit area 40px) remounts the example via a `key`. Code: `ServerCodeBlock` (`fumadocs-ui/components/codeblock.rsc`) of the example's exact source, `lang="tsx"`.
  - `<ComponentSource name: string />` - every file of an item as a titled `ServerCodeBlock` with its copy button (Manual install).
  - `getMDXComponents` adds `ComponentPreview`, `ComponentSource`, `Tabs`, `Tab`.

- [ ] **Step 1: Failing tests:** `registryIndex` keys equal the set of `registry:example` names in `registry.json`; `getItemSource("dialog-demo")` returns the file's exact content (call the function directly; `"use cache"` is a no-op outside Next - if Vitest rejects the directive, export an uncached `readItemSource` used by both and test that); `getItemSource("nope")` rejects.
- [ ] **Step 2: Run** - Expected: FAIL. **Step 3: Implement.** **Step 4: Run** - Expected: PASS.
- [ ] **Step 5:** Install tabs need no component: an MDX ` ```npm ` block (`npx shadcn@latest add https://perceptionui.dev/r/dialog.json`) becomes `pnpm | npm | yarn | bun` tabs through fumadocs-mdx's default `remarkNpm`. Confirm the default is on in `node_modules/fumadocs-mdx/dist/preset-*.js`.
- [ ] **Step 6: Commit** `feat: component preview, code and source blocks`.

---

### Task 5: Customize panel

**Files:**
- Create: `src/components/docs/customize/types.ts`, `src/components/docs/customize/snippet.ts`, `src/components/docs/customize/customize-panel.tsx` (client), `src/components/docs/customize/dialog.controls.tsx`, `src/components/docs/customize/customize.test.tsx`
- Modify: `src/components/docs/component-preview.tsx` (accepts `controls?: string`), `src/components/mdx.tsx`

**Interfaces:**
- Produces:
  ```ts
  type Control =
    | { kind: "segmented"; prop: string; label: string; options: readonly string[]; default: string }
    | { kind: "toggle"; prop: string; label: string; default: boolean; invert?: boolean };
  type ControlsDef<V> = { controls: readonly Control[]; component: string; render: (values: V) => ReactNode };
  function snippet(def: ControlsDef<any>, values: Record<string, unknown>): string;
  ```
  - `snippet` prints the controlled component's opening tag with only non-default props, strings as `prop="x"`, booleans as `prop={false}` (or `prop` for true), inverted toggles printed as the Base UI prop (`disablePointerDismissal`).
  - `dialogControls` (in `dialog.controls.tsx`): `size` segmented `sm | default | lg`; `showCloseButton` toggle "Close button" default `true`; `dismissible` toggle "Close on outside click" default `true`, inverted to `disablePointerDismissal` on `Dialog`. Its `render(values)` is the demo's dialog with the values applied. Two components are controlled (`Dialog`, `DialogContent`), so `snippet` returns one line per component that has a non-default prop, and the default line for each otherwise.
  - Ruling to record: the Code tab shows `dialog-demo.tsx` unchanged; the preview renders `dialogControls.render(values)`. Two tests below keep them identical at defaults.

- [ ] **Step 1: Failing tests:**
  - `snippet(dialogControls, defaults)` → `"<Dialog>\n<DialogContent>"`, and each line, without its closing `>`, appears in `dialog-demo.tsx`'s source (the spec's test; the demo's `DialogContent` also carries `initialFocus`, which is not a control).
  - `snippet(..., { size: "lg", showCloseButton: false, dismissible: false })` → `"<Dialog disablePointerDismissal>\n<DialogContent size=\"lg\" showCloseButton={false}>"`.
  - `renderToStaticMarkup(dialogControls.render(defaults))` equals `renderToStaticMarkup(<DialogDemo />)`.
- [ ] **Step 2: Run** - Expected: FAIL. **Step 3: Implement** the panel beside the stage (stacked under it below 768px): Base UI `RadioGroup` styled as a segmented control and `Switch` for toggles, labelled, keyboard operable, focus rings from the global rule; under the controls a `DynamicCodeBlock` (`fumadocs-ui/components/dynamic-codeblock`) of the snippet with a copy button; a "Reset" text button appears only when a value differs from its default. Changing a control remounts nothing; the open dialog updates live. **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Customize panel for component previews`.

---

### Task 6: API tables, Copy page and the Dialog page

**Files:**
- Add dependency: `fumadocs-typescript@5.6.5`
- Create: `src/components/docs/props-table.tsx`, `src/components/docs/copy-page.tsx` (client), `src/components/docs/base-ui-link.tsx`, `content/docs/components/meta.json`, `content/docs/components/dialog.mdx`
- Modify: `content/docs/meta.json` (`"pages": ["index", "installation", "components"]`), `src/lib/source.ts` (`docs: { postprocess: { includeProcessedMarkdown: true } }`), `src/app/docs/[[...slug]]/page.tsx`, `src/components/mdx.tsx`, `src/app/docs-setup.test.ts`

**Interfaces:**
- Produces:
  - `<PropsTable path: string; name: string; baseUi?: string />` - `"use cache"` + `cacheLife("max")` around `AutoTypeTable` from `fumadocs-typescript/ui` with one module-level `createGenerator()`; when `baseUi` is set, a line under the table: "Also accepts every prop of Base UI's `<part>`." linking to it.
  - `<CopyPageButton markdown: string />` - copies, then shows a check for 1.5s; `aria-live` announces "Copied".
  - `<BaseUiLink href: string />` - "Built on Base UI ↗" link under the description.
  - The docs page renders `CopyPageButton` beside `DocsTitle` with `await page.data.getText("processed")`.

- [ ] **Step 1: Failing tests** in `docs-setup.test.ts`: `content/docs/components/dialog.mdx` exists with frontmatter title `Dialog`; it contains, in this order, the headings `Installation`, `Usage`, `Composition`, `Examples`, `API reference`, `Accessibility`; it uses `<ComponentPreview name="dialog-demo"` with `controls="dialog"`, a ` ```npm ` block with the dialog URL, `<ComponentSource name="dialog"`, a `<PropsTable` for `DialogContentOwnProps`, and one `<ComponentPreview` per example item; `source.ts` enables processed markdown.
- [ ] **Step 2: Run** - Expected: FAIL. **Step 3: Write** the page:
  - Description: "A window over the page that grows out of the button that opened it." Then `<BaseUiLink href="https://base-ui.com/react/components/dialog" />`.
  - Installation: `Tabs` CLI / Manual; Manual = ` ```npm npm install @base-ui/react ``` ` + `<ComponentSource name="dialog" />`.
  - Usage: the import line and the smallest example (code blocks).
  - Composition: a code block tree `Dialog › DialogTrigger, DialogContent › DialogHeader › DialogTitle, DialogDescription · DialogFooter › DialogClose`.
  - Examples: Destructive, Nested, Long content, Opened from code - a sentence each, then its preview.
  - API reference: `PropsTable` for `DialogContentOwnProps` (with `baseUi` link to the Popup reference); for `Dialog`, `DialogTrigger`, `DialogTitle`, `DialogDescription`, `DialogClose` one line each linking to their Base UI reference (they add no props).
  - Accessibility: a table of keys (`Esc` closes, `Tab`/`Shift+Tab` cycle inside, `Enter`/`Space` on the trigger opens) and two lists: what Base UI provides (focus trap, focus return, `aria-labelledby`/`describedby`, inert background, scroll lock) and what PerceptionUI adds (the Morph that falls back when there's no trigger, reduced-motion fade, 44px touch targets, stacked footer on narrow screens).
  - Footer: Fumadocs' previous / next and the on-page table of contents. "Related components" waits for a second component; ledger it as a ruling.
- [ ] **Step 4: Run** tests - Expected: PASS. Then `pnpm build` - Expected: exit 0 and `/docs/components/dialog` listed as `○` (static). If it is `◐`/`ƒ`, find the uncached read and move it into a `"use cache"` scope.
- [ ] **Step 5: Commit** `feat: Dialog docs page with API tables and Copy page`.

---

### Task 7: Remove the prototype and polish pass

**Files:**
- Delete: `src/app/proto/`

- [ ] **Step 1:** Delete `src/app/proto`; `pnpm test` - Expected: all pass, including `starter assets are gone`.
- [ ] **Step 2: Browser pass** on `/docs/components/dialog` (dev server on :3000; never restart it), each checked and fixed before moving on:
  - Morph from the demo trigger, from a ghost trigger (accent start color), nested (parent steps back, child morphs from "Delete..."), delete-while-open (closes with the fallback), controlled example (fallback), long content scrolls inside.
  - Customize: every control updates the open dialog and the snippet; Reset appears and works; keyboard only; focus rings consistent with Fumadocs controls.
  - Replay remounts; Code tab shows the demo; install tabs switch package managers; Copy page copies and announces.
  - Light and dark, 375px width (panel stacks under the stage, footer buttons stack), reduced motion (inspect the computed transition on the popup), console clean.
- [ ] **Step 3:** `pnpm build` - Expected: exit 0; `public/r/dialog.json` and the five example JSONs exist.
- [ ] **Step 4: Commit** `chore: remove the Dialog prototype`.
