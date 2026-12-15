# Disclosure Components (Layer 2, Batch 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Tabs, Collapsible, Accordion and Scroll Area in the Hairline look, with Accordion and Collapsible opening and closing in the Glide motion the user picked, each with a docs page showing shadcn's examples.

**Architecture:** The existing system, as in Batch 1: one registry file per component in `src/registry/perception/ui/` on `@base-ui/react@1.9.0` (`tabs`, `collapsible`, `accordion`, `scroll-area`), examples in `src/registry/perception/examples/`, entries in `registry.json` and `src/components/docs/registry-index.tsx`, Customize panels where options change the look, an MDX page per component. Glide lives as literal classes in both `collapsible.tsx` and `accordion.tsx` (each file must stand alone when copied); a test helper, `src/registry/glide-look.ts`, lists those classes so both files' tests fail if either drifts, the way `popup-look.ts` keeps the popups in step. Tabs comes first because Collapsible's File Tree example uses it.

**Tech Stack:** Next.js 16.5, Tailwind CSS 4.3, Base UI 1.9.0, Lucide, Fumadocs 16, Vitest 4 with happy-dom.

**Spec:** `docs/superpowers/specs/2026-12-15-components-layer-2-design.md`: "Batch 2: disclosure", "Per component" (Collapsible, Accordion, Scroll Area, Tabs) and "Decided in Batch 2". Shadcn's example lists were read on 2026-12-15 from `https://ui.shadcn.com/docs/components/base/<name>.md`; each task names the examples to build. Where shadcn's "Usage" is a snippet it lives in the page's Usage section, not as a preview.

**Branch:** `feat/disclosure-components`, created from `feat/display-components` (stacked; both unpushed). Never push without asking.

## Global Constraints

- Everything in the Batch 1 plan's Global Constraints still holds (shadcn tokens only, `data-slot` on every part, `className` merged last through `cn`, `@base-ui/react@1.9.0` and the utils URL in every `registry:ui` item, `lucide-react` listed exactly when imported, no `perceptionui` dependency, no em dash, en dash or ellipsis character, Lucide icons only, the Bloom focus ring on every focusable part, image outlines, 44px touch targets that don't overlap, `hover:` only, worst-case example content, `<img>` and `<a>` not Next.js versions, no RTL examples, no nested interactive elements, docs page sections in order, `requiredExamples` pinned, Customize panels at defaults equal the demo).
- **Server-safe:** a registry file without `"use client"` passes Base UI a string `className` unless it was given a function (the registry rule from Batch 1's review enforces it). Files that need React state or context are `"use client"`.
- **Glide** (spec, "Decided in Batch 2"), on `AccordionContent` and `CollapsibleContent`:
  - Panel: `h-(--accordion-panel-height)` / `h-(--collapsible-panel-height)`, `overflow-hidden`, `transition-[height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]`, `data-starting-style:h-0 data-ending-style:h-0`, `motion-reduce:transition-none`.
  - Content (an inner `div` the part renders around `children`): fades in over 180ms after 75ms and rises 4px (`-translate-y-1`) over 240ms after 30ms; on close it leaves over 120ms with no delay. The rise applies only under `motion-safe:`; with reduced motion the content only fades, in 150ms, with no delay.
  - Chevron (Accordion's `ChevronDown`): turns `rotate-180` when open, same 300ms and curve, `motion-reduce:transition-none`.
  - Closed panels use `hiddenUntilFound` by default, so the browser's find searches and opens them.
  - **How the content follows the panel:** Base UI marks only the panel (`data-starting-style`, `data-ending-style`), so the panel carries `group/glide` and the inner content keys off it (`group-data-starting-style/glide:opacity-0`, `motion-safe:group-data-starting-style/glide:-translate-y-1`, and the same for `ending-style`). Per-property timing uses arbitrary properties: `transition-[opacity,translate]`, `[transition-duration:180ms,240ms]`, `[transition-delay:75ms,30ms]` on open, and `group-data-ending-style/glide:[transition-duration:120ms]` `group-data-ending-style/glide:[transition-delay:0ms]` on close. Both files use the group name `glide`, so `glide-look.ts` lists identical strings for both.
- **Tabs indicator:** one sliding indicator (Base UI `Tabs.Indicator`, positioned by `--active-tab-left/top/width/height`), moving over 200ms `cubic-bezier(0.23,1,0.32,1)` with `motion-reduce:transition-none`. Panels switch at once, with no fade (tab switching is frequent).

## Review Focus

1. **Find in page on a closed answer:** searching for text inside a closed Accordion item or Collapsible opens it. A closed panel carries `hidden="until-found"`. DOM tests in Tasks 2 and 3.
2. **Reduced motion:** nothing in Accordion, Collapsible or Tabs moves; the content still fades. Tested on classes in Tasks 1 to 3 (`motion-reduce:transition-none` on height, chevron and indicator; the rise only under `motion-safe:`).
3. **Four tabs on a 375px screen:** the list fits the width without scrolling the page. Example lists are `w-full` with triggers that share the width; checked in the browser in Task 5.
4. **Keyboard:** arrow keys move between tabs (Home and End to the ends) and select them; Enter and Space toggle accordion items; a disabled item or tab is skipped. DOM tests in Tasks 1 and 3.
5. **A scrollable region reached by keyboard** is focusable only when it overflows, shows the Bloom ring, and is announced by name when given one: `aria-label` or `aria-labelledby` on `ScrollArea` go to the viewport, which then has `role="region"`. Tests in Task 4.

---

### Task 1: Tabs (and the branch)

**Files:** Create `tabs.tsx`, `tabs.test.tsx`, `tabs.dom.test.tsx`; examples `tabs-demo` (Overview, Analytics, Reports, Settings, each panel a Card with a title, description and a paragraph of real copy), `tabs-line` (`variant="line"`, Overview, Analytics, Reports, with panels), `tabs-vertical` (Account, Password, Notifications, with short panels beside the list), `tabs-disabled` (Home, Billing and a disabled "Team (upgrade to unlock)"), `tabs-icons` (Preview with `AppWindow`, Code with `Code`); `customize/tabs.controls.tsx` (`variant` select: default, line); `tabs.mdx`. Before the first commit: `git switch -c feat/disclosure-components` and commit the spec update and this plan as `docs: Batch 2 plan and the Glide decision`.

**Interfaces:**
- Produces: `Tabs` (Base UI `Tabs.Root`, `data-slot="tabs"`, `group/tabs flex gap-2 data-[orientation=horizontal]:flex-col`), `TabsList({ variant = "default" }: { variant?: "default" | "line" } & Tabs.List.Props)` (`data-variant`; default: `relative inline-flex h-8 w-fit items-center rounded-lg bg-muted p-[3px] text-muted-foreground`, vertical `flex-col h-fit`; line: `bg-transparent gap-1 rounded-none p-0`, a border on the side the indicator rides; renders its own `Tabs.Indicator`: default a `rounded-md bg-background` pill with the light-mode raised shadow and `dark:ring-1 dark:ring-foreground/10`, line a 2px `bg-foreground` bar on the bottom, or the end side when vertical), `TabsTrigger` (Base UI `Tabs.Tab`: `relative z-10 inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium whitespace-nowrap`, `data-active:text-foreground`, `hover:text-foreground`, disabled `opacity-50`, Bloom ring, `pointer-coarse:` height 44px), `TabsContent` (Base UI `Tabs.Panel`, `flex-1 text-sm outline-none` plus the Bloom ring for when the panel itself takes focus).

- [ ] **Step 1: Failing tests:** `"the list is a muted 32px track, or a bare line"`, `"one indicator slides under the active tab and stands still with reduced motion"` (classes `transition-[translate,width,height]`, `duration-200`, `ease-[cubic-bezier(0.23,1,0.32,1)]`, `motion-reduce:transition-none`, `translate-x-(--active-tab-left)` horizontal, `translate-y-(--active-tab-top)` vertical), `"triggers are 44px on touch"`, `"panels switch without a fade"` (no `transition` class on `tabs-content`), `"no site-only tokens"`; DOM: `"arrow keys, Home and End move between tabs and select them, skipping a disabled one"`, `"the active tab and its panel are linked"` (`aria-controls`, `aria-labelledby`, `aria-selected`).
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/tabs` - Expected: FAIL (no module).
- [ ] **Step 3: Implement**, examples, panel, page; wire with `registry.json`, `registry-index.tsx`, `meta.json`, `requiredExamples`.
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Tabs, with docs`.

### Task 2: Collapsible

**Files:** Create `collapsible.tsx`, `collapsible.test.tsx`, `collapsible.dom.test.tsx`, `src/registry/glide-look.ts`; examples `collapsible-demo` (controlled: "Order #4189", Status "Shipped", a ghost `icon-sm` trigger with `ChevronsUpDown` and sr-only "Toggle order details", hidden rows for the shipping address and the items), `collapsible-controlled` (a Switch "Show advanced options" driving `open`, with the panel's state written out), `collapsible-basic` (in a Card: a full-width ghost Button "Product details" with a `ChevronDown` that turns with Glide, the root `rounded-lg data-open:bg-muted/50`, a paragraph and an `xs` "Learn more" Button), `collapsible-settings` (Card `size="sm"` "Radius": Radius X and Radius Y inputs always shown, Top left and Top right in the panel, every input with its own `id` and a matching sr-only label; an outline `icon-sm` trigger switching `Maximize2` and `Minimize2`, labelled "Show all corners" / "Show fewer corners"), `collapsible-file-tree` (Card `size="sm"`, `max-w-64`, Tabs Explorer and Outline in the header, nested folders as Collapsibles whose ghost triggers carry a `ChevronRight` turning 90 degrees with the Glide timing, files as `link` Buttons with `File`, at least four levels deep and one long file name); `collapsible.mdx`.

**Interfaces:**
- Consumes: Tabs (Task 1), Card, Button, Field, Input, Switch.
- Produces: `Collapsible` (Base UI `Collapsible.Root`, `data-slot="collapsible"`), `CollapsibleTrigger` (`Collapsible.Trigger`, Bloom ring when it renders its own button), `CollapsibleContent({ hiddenUntilFound = true, className, children, ...props }: Collapsible.Panel.Props)` (the Glide panel classes with `--collapsible-panel-height` and `group/glide`, wrapping `children` in a `div data-slot="collapsible-content-inner"` with the Glide content classes). `glide-look.ts` exports `glidePanelClasses` (shared by both, without the height variable), `glideContentClasses`, `glideChevronClasses` (string arrays).

- [ ] **Step 1: Failing tests:** `"content opens and closes with Glide"` (every `glidePanelClasses` and `glideContentClasses` entry present, and `h-(--collapsible-panel-height)`), `"with reduced motion nothing moves and the content only fades"`, `"no site-only tokens"`; DOM: `"the trigger toggles the panel and reports it"` (`aria-expanded`, `aria-controls`), `"a closed panel is hidden until found"` (`hidden="until-found"`).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, page (no Customize panel: the demo is controlled and has no options to switch).
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Collapsible, with docs`.

### Task 3: Accordion

**Files:** Create `accordion.tsx`, `accordion.test.tsx`, `accordion.dom.test.tsx`; examples `accordion-demo` (shipping, returns, support; `defaultValue={["shipping"]}`, `max-w-lg`), `accordion-basic` (three items from an array, the first open, one answer several sentences long), `accordion-multiple` (`multiple`, Notification settings, Privacy and security, Billing and subscription, the first open), `accordion-disabled` (the second item disabled: "Premium feature information"), `accordion-borders` (the root `rounded-xl border`, items `px-4`), `accordion-card` (inside a Card: "Subscription and billing" with a description; `defaultValue={["plans"]}`); `customize/accordion.controls.tsx` (`multiple` switch); `accordion.mdx`.

**Interfaces:**
- Consumes: `glide-look.ts` (Task 2), Card.
- Produces: `Accordion({ hiddenUntilFound = true, ... }: Accordion.Root.Props)` (`data-slot="accordion"`, `flex w-full flex-col`), `AccordionItem` (`border-b last:border-b-0`), `AccordionTrigger` (inside `Accordion.Header`: `group/accordion-trigger flex flex-1 items-start justify-between gap-4 rounded-lg py-4 text-start text-sm font-medium hover:underline underline-offset-4`, Bloom ring, disabled `opacity-50` and no underline, a trailing `ChevronDown` `size-4 shrink-0 translate-y-0.5 text-muted-foreground` with `glideChevronClasses` and `group-data-panel-open/accordion-trigger:rotate-180`), `AccordionContent` (the Glide panel classes with `--accordion-panel-height` and `group/glide`, children in a `div data-slot="accordion-content-inner"` with the Glide content classes and `pb-4 text-sm`, links inside underlined).

- [ ] **Step 1: Failing tests:** `"panels open and close with Glide, the same as Collapsible"` (all of `glide-look.ts` present), `"the chevron turns 180 degrees with the panel and stands still with reduced motion"`, `"items are divided by a hairline, the last without one"`, `"no site-only tokens"`; DOM: `"Enter and Space toggle an item; only one is open unless multiple"`, `"a disabled item can't be opened"`, `"a closed answer is hidden until found"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel, page.
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Accordion, with docs`.

### Task 4: Scroll Area

**Files:** Create `scroll-area.tsx`, `scroll-area.test.tsx`, `scroll-area.dom.test.tsx`; examples `scroll-area-demo` (`h-72 w-48 rounded-lg border`, `aria-label="Tags"`, a "Tags" heading and 50 version tags from `v1.2.0-beta.50` down, each followed by a Separator), `scroll-area-horizontal` (`w-96 max-w-full rounded-lg border whitespace-nowrap`, `aria-label="Artwork"`, four Unsplash artworks as `<img>` with `width`/`height` and the image outline, each with a "Photo by" caption and an artist name, then `<ScrollBar orientation="horizontal" />`); `scroll-area.mdx`.

**Interfaces:**
- Consumes: Separator.
- Produces: `ScrollArea({ className, children, "aria-label", "aria-labelledby", ...props }: ScrollArea.Root.Props)` (`"use client"`; Root `relative overflow-hidden`; a Viewport `size-full rounded-[inherit]` with the Bloom ring, given the label and `role="region"` when labelled; children inside; a vertical `ScrollBar`; `ScrollArea.Corner`), `ScrollBar({ orientation = "vertical" })` (`flex touch-none p-px select-none transition-colors`, vertical `h-full w-2.5 border-l border-l-transparent`, horizontal `h-2.5 flex-col border-t border-t-transparent`; Thumb `relative flex-1 rounded-full bg-border`, always visible, `hover:bg-muted-foreground/50`).

- [ ] **Step 1: Failing tests:** `"the viewport has the Bloom ring and rounds with its container"`, `"a label names the scrolling region"` (`aria-label` lands on `scroll-area-viewport` with `role="region"`, not on the root; no `role` without a label), `"the thumb is always visible and the bar never takes a tap"` (`touch-none`, no `opacity-0`), `"no site-only tokens"`; DOM: `"the viewport takes keyboard focus only when it overflows"` (stub `scrollHeight` to exceed `clientHeight`: `tabIndex` 0; otherwise -1).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, page (no panel).
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Scroll Area, with docs`.

### Task 5: Polish pass

**Files:** Whatever the pass finds.

- [ ] **Step 1:** In the browser, open the four new pages in dark and light and at 375px: every example renders, nothing scrolls the page sideways (Review Focus 3), Glide matches the prototype (sample the panel height and content opacity while opening and closing, as the prototype round did), the browser's find opens a closed accordion answer (Review Focus 1), keyboard focus shows the Bloom ring on triggers, tabs and the scroll viewport, the console is clean.
- [ ] **Step 2:** Fix what the pass finds, each with a failing test first where a test can catch it.
- [ ] **Step 3: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build` - Expected: PASS, every docs page static.
- [ ] **Step 4: Commit** `fix: Batch 2 polish pass` (if anything changed).
