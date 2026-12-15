# Overlay Components (Layer 2, Batch 3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Alert Dialog, Drawer, Sheet, Hover Card and Context Menu. Sheets and drawers enter with the Recede motion the user picked, with Float as a `floating` variant. Alert Dialog grows from its button with the Dialog's Morph. Hover Card and Context Menu use the approved popup look. Each gets a docs page with shadcn's examples.

**Architecture:** The existing system, as in Batches 1 and 2: one registry file per component in `src/registry/perception/ui/` on `@base-ui/react@1.9.0`, examples in `src/registry/perception/examples/`, entries in `registry.json` and `src/components/docs/registry-index.tsx`, Customize panels where options change the look, and an MDX page per component.
- **Morph:** the trigger-measuring code moves out of `dialog.tsx` into a shared lib item, `src/registry/perception/lib/morph.ts` (`registry:lib`, published as `morph.json`). Dialog and Alert Dialog both import it.
- **Recede:** Sheet and Drawer are both built on Base UI `Drawer`, so both tell the receding page wrapper when they are open. The wrapper parts live in `drawer.tsx`. A test helper, `src/registry/overlay-look.ts`, lists the classes Sheet and Drawer must share, so both files' tests fail if either drifts (as `glide-look.ts` does for Batch 2).
- **The site** wraps its root layout in the receding parts, so every drawer and sheet preview on perceptionui.dev shows the real effect.

**Tech Stack:** Next.js 16.5, Tailwind CSS 4.3, Base UI 1.9.0, Lucide, Fumadocs 16, Vitest 4 with happy-dom.

**Spec:** `docs/superpowers/specs/2026-12-15-components-layer-2-design.md`: "Batch 3: overlays", "Per component" (Alert Dialog, Sheet, Drawer, Hover Card, Context Menu) and "Decided in Batch 3", which overrides the Sheet line (Sheet is built on Base UI `Drawer`). Shadcn's example lists come from `https://ui.shadcn.com/docs/components/base/<name>.md`; each task names the examples to build. Where shadcn's "Usage" is a snippet, it lives in the page's Usage section, not as a preview.

**Branch:** `feat/overlay-components`, created from `feat/disclosure-components` (stacked; all unpushed). Never push without asking.

## Global Constraints

- **Everything from Batches 1 and 2 still holds:**
  - shadcn tokens only;
  - `data-slot` on every part;
  - `className` merged last through `cn`;
  - `@base-ui/react@1.9.0` and the utils URL in every `registry:ui` item;
  - `lucide-react` listed exactly when imported;
  - no em dash, en dash or ellipsis character;
  - Lucide icons only;
  - the Bloom focus ring on every focusable part;
  - image outlines;
  - 44px touch targets that don't overlap;
  - `hover:` only;
  - worst-case example content;
  - `<img>` and `<a>`, not the Next.js versions;
  - no RTL examples;
  - no nested interactive elements;
  - docs page sections in order;
  - `requiredExamples` pinned;
  - Customize panels at their defaults equal the demo;
  - the server-safe `className` rule.
- **The `perceptionui` package:** the registry rule "only the Dialog uses the `perceptionui` package" becomes "only Dialog and Alert Dialog". Both carry the `@import "perceptionui/tailwind.css"` css entry.
- **Recede** (spec, "Decided in Batch 3"), on `SheetContent` and `DrawerContent` with the default variant:
  - **Panel:** slides fully in from its edge, flush against it, with only the inside corners rounded 16px.
  - **Timing:** `transition-[transform] duration-450 ease-[cubic-bezier(0.32,0.72,0,1)]` on panel, backdrop and page alike.
    - Close: `data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*337ms)]` (0.75 of 450, scaled by the swipe's speed).
    - `data-swiping:duration-0`.
  - **Backdrop:**
    - `bg-black/35`, with opacity following `1 - var(--drawer-swipe-progress)`;
    - fades over the same timing;
    - `supports-[-webkit-touch-callout:none]:absolute`, as the Dialog's backdrop has.
- **Float** (`variant="floating"`):
  - the panel is a card `8px` from the screen edges, all corners 16px;
  - it travels 24px and fades, over 380ms on the same curve;
  - its backdrop is `bg-black/40` with `backdrop-blur-xs` (4px).
- **The receding page** (the wrapper parts in `drawer.tsx`):
  - **While a drawer or sheet is open** (Base UI `Indent` gets `data-active`), the page:
    - scales to 0.96;
    - moves down 10px;
    - rounds its top corners to 16px;
    - sits against a black `IndentBackground`.
  - **While dragging**, the page follows `--drawer-swipe-progress`: it scales back toward 1 as the panel is dragged away. There's no transition while the finger moves; use Base UI's `--indent-transition` pattern from its indent demo.
  - **Scrolled pages:** the page must recede around what is on screen, not the document's top. The scale origin and the rounded top edge sit at the scroll position when the drawer opened, read from `window.scrollY` in the Indent's style function, only while active.
  - **Without the wrapper,** sheets and drawers work and the page stays put.
- **Surface:**
  - `bg-popover text-popover-foreground`;
  - light mode: the Dialog's layered shadow;
  - dark mode: `shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]`.
- **Handle** (`DrawerContent`, `showSwipeHandle` default true): a `h-1 w-10 rounded-full bg-muted-foreground/40` pill, 10px from the top (`w-8` on floating). It's hidden when the swipe direction is left or right (style on the popup's `data-swipe-direction`), `aria-hidden`.
- **Snap points:** the panel's transform is `translateY(calc(var(--drawer-snap-point-offset,0px) + var(--drawer-swipe-movement-y,0px)))`. With the default variant, the surface continues 3rem below the screen (an `after:` block in the panel's color), so dragging up never shows a gap.
- **Reduced motion:**
  - panels and backdrops only fade, in 150ms, with no travel;
  - the page doesn't recede (`motion-reduce:` resets on the Indent);
  - a drawer still follows the finger.
- **Focus on open:** `initialFocus={(type) => type === "touch" ? popupRef.current : true}` on both. On a touch screen the panel itself takes focus, so no keyboard pops up; otherwise the first field does.
- **Alert Dialog:**
  - the Dialog's surface, the Morph from the `perceptionui` package, 380ms both ways and the 60% backdrop with 4px blur, exactly as `dialog.tsx`;
  - no close button;
  - outside clicks don't close it (Base UI AlertDialog's default);
  - `AlertDialogCancel` and `AlertDialogAction` render `Button` (outline and default variants) and take Button's `variant` and `size`.
- **Hover Card and Context Menu:** `popupSurfaceClasses` and `popupItemClasses` from `src/registry/popup-look.ts`, with the 120ms fade. Their tests call `expectPopupLook`.

## Review Focus

1. **Opening a drawer on a scrolled page** recedes around what is on screen, not the top of the document. DOM test in Task 3: with `window.scrollY` stubbed to 1200, the active Indent's `transform-origin` contains `1200px`. Checked in the browser in Task 6 on a long docs page.
2. **Opening a sheet or drawer by touch** doesn't pop the keyboard: focus lands on the panel, not the first input. DOM tests in Tasks 3 and 4 call the `initialFocus` function with `"touch"` and with `"mouse"`.
3. **A sheet swipes away toward its own edge:** a left sheet dismisses swiping left, a top sheet swiping up. DOM test in Task 4: the Base UI root receives `swipeDirection` "left" for `side="left"`, "up" for top, "down" for bottom and "right" for right.
4. **Reduced motion:** sheets, drawers and the page don't move; panels only fade. Class tests in Tasks 3 and 4 (`motion-reduce:` resets on panel and Indent).
5. **Escape and outside clicks:**
   - Escape in a nested drawer closes only the top one;
   - an Alert Dialog ignores outside clicks and closes on Escape;
   - Escape in a Context Menu submenu closes only the submenu.

   DOM tests in Tasks 2, 3 and 5.

---

### Task 1: Morph as a shared lib (and the branch)

**Files:** Create `src/registry/perception/lib/morph.ts` and `morph.test.ts`. Modify `dialog.tsx` and `dialog.test.tsx` (the `morphOrigin` tests move to `morph.test.ts`), plus `registry.json` (new `morph` item, `registry:lib`; Dialog gains `https://perceptionui.dev/r/morph.json` in `registryDependencies`). Before the first commit: `git switch -c feat/overlay-components`, and commit the spec update and this plan as `docs: Batch 3 plan and the Recede decision`.

**Interfaces:**
- Produces, from `morph.ts`:
  - `MorphTrigger` (type, unchanged);
  - `morphOrigin(trigger, viewport)` (unchanged);
  - `useMorph({ open, onOpenChange, onOpenChangeComplete })`, returning `{ origin: Record<string, string> | null; onOpenChange; onOpenChangeComplete }`. It holds exactly the trigger, measure and close-from-code logic now inside `Dialog`. `onOpenChange` has the shape `(open: boolean, details: { trigger?: Element | null }) => void`, which fits both Base UI Dialog and AlertDialog.
- **Dialog's public parts don't change.**

- [ ] **Step 1: Failing tests:** `morph.test.ts` with the four existing `morphOrigin` tests moved over, plus `"a registry:lib item named morph ships morph.ts and Dialog depends on it"` in `registry.test.ts`.
- [ ] **Step 2: Run** `pnpm test src/registry` - Expected: FAIL (no module, no item).
- [ ] **Step 3: Implement** `morph.ts`, and refactor `Dialog` to use `useMorph`, deleting the moved code.
- [ ] **Step 4: Run** `pnpm test` (Dialog's existing DOM tests are the safety net) and `pnpm exec tsc --noEmit`. In the browser, open the Dialog docs demo: it still grows from its button. Expected: PASS.
- [ ] **Step 5: Commit** `refactor: Morph lives in a shared lib`.

### Task 2: Alert Dialog

**Files:**
- Create `alert-dialog.tsx`, `alert-dialog.test.tsx` and `alert-dialog.dom.test.tsx`.
- Examples:
  - `alert-dialog-demo`: "Delete project?" for the long project name "Perception Design System: Tokens, Components and Docs", with what is lost listed in the description, Cancel and a destructive "Delete project".
  - `alert-dialog-basic`: "Discard unsaved changes?"
  - `alert-dialog-small`: `size="sm"`, "Allow notifications?", with Don't allow and Allow.
  - `alert-dialog-media`: an `AlertDialogMedia` holding `CircleFadingPlus`, "Share this project?"
  - `alert-dialog-small-media`: `sm` with a `Bluetooth` media icon.
  - `alert-dialog-destructive`: `Trash2` media in a destructive tint, "Delete 3 files?"
- `customize/alert-dialog.controls.tsx`: a `size` select.
- `alert-dialog.mdx`.
- Registry rule update (see Global Constraints).

**Interfaces:**
- Consumes: `useMorph` (Task 1), Button.
- Produces:
  - `AlertDialog` (Root with `useMorph`);
  - `AlertDialogTrigger`;
  - `AlertDialogContent({ size = "default" }: { size?: "default" | "sm" } & AlertDialog.Popup.Props)`:
    - default is `w-[min(28rem,calc(100vw-2rem))]`;
    - `sm` is `w-[min(20rem,calc(100vw-2rem))]`, with the footer as two equal columns and the header centred;
  - `AlertDialogHeader`, `AlertDialogMedia` (`size-10 rounded-md bg-muted [&_svg]:size-5`, centred in `sm`), `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`;
  - `AlertDialogCancel` (`AlertDialog.Close` rendering `Button variant="outline"`) and `AlertDialogAction` (a `Button`). Both take `variant` and `size` from Button's props.

- [ ] **Step 1: Failing tests:**
  - `"the surface and motion match the Dialog's"`: the backdrop classes and the `morph`, `morph-surface` and `morph-content` classes are equal to Dialog's.
  - `"small centres the header and splits the footer"`
  - `"there is no close button"`
  - `"no site-only tokens"`
  - DOM:
    - `"an outside click leaves it open and Escape closes it"`;
    - `"the dialog is an alertdialog named by its title and described by its description"`;
    - `"Cancel closes and returns focus to the trigger"`.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/alert-dialog` - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel and page; wire it up.
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Alert Dialog, with docs`.

### Task 3: Drawer, the receding page, and the site wrapper

**Files:**
- Create `drawer.tsx`, `drawer.test.tsx`, `drawer.dom.test.tsx` and `src/registry/overlay-look.ts`.
- Modify `src/app/layout.tsx`: wrap the body's content in `DrawerProvider`, `DrawerIndentBackground` and `DrawerIndent`.
- Examples:
  - `drawer-demo`: "Move goal", a daily calorie goal with minus and plus `icon` Buttons (`aria-label`s), a big `tabular-nums` number and "calories per day". Submit confirms inline ("Goal set to 350 calories per day.") instead of a toast; Cancel closes.
  - `drawer-swipe-handle`: `showSwipeHandle={false}` against the default.
  - `drawer-position`: four buttons, Top, Right, Bottom and Left, each opening a drawer with that `swipeDirection`.
  - `drawer-nested`: a drawer whose content opens a second drawer. The parent steps back with Base UI's `--nested-drawers` scale (0.05 a step), and its content dims.
  - `drawer-non-modal`: `modal={false}`; the page behind stays usable.
  - `drawer-snap-points`: Activity with 30 rows of long real copy; snap points `["20rem", 1]`, peek and full.
  - `drawer-responsive`: "Edit profile". A Dialog at 768px and wider, a Drawer below. The choice is made when it opens (`matchMedia` in the click handler), so nothing flashes on load.
  - `drawer-floating`: `variant="floating"`.
- `customize/drawer.controls.tsx`: a `variant` select and a `showSwipeHandle` switch.
- `drawer.mdx`, with a "Receding page" section showing the three wrapper parts in a root layout, and noting that without them the page stays put.

**Interfaces:**
- Consumes: Button, Dialog (responsive example), Field, Input.
- Produces:
  - `Drawer` (Base UI `Drawer.Root`; every Root prop passes through, including `swipeDirection`, `snapPoints`, `snapPoint`, `onSnapPointChange`, `modal` and `disablePointerDismissal`);
  - `DrawerTrigger`, `DrawerPortal`, `DrawerOverlay`;
  - `DrawerContent({ variant = "default", showSwipeHandle = true }: { variant?: "default" | "floating"; showSwipeHandle?: boolean } & Drawer.Popup.Props)`, which renders Portal, Overlay, Viewport, Popup (with the `initialFocus` rule), the handle and `Drawer.Content` around children;
  - `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerFooter`, `DrawerClose`, `DrawerSwipeHandle`;
  - the wrapper parts `DrawerProvider`, `DrawerIndentBackground` (`fixed inset-0 bg-black`) and `DrawerIndent` (`relative min-h-dvh bg-background` plus the Recede page classes and the scroll-aware style).
- `overlay-look.ts` exports `recedePanelClasses`, `floatingPanelClasses`, `recedeBackdropClasses` and `floatingBackdropClasses` (string arrays shared with Sheet).

- [ ] **Step 1: Failing tests:**
  - `"the panel recedes in with the shared timing"`: every `recedePanelClasses` entry.
  - `"floating is a card 8px from the edges that fades in"`
  - `"the handle hides for sideways drawers and can be turned off"`
  - `"with reduced motion nothing travels and the page stands still"`
  - `"no site-only tokens"`
  - DOM:
    - `"the page recedes around the scroll position"`: Review Focus 1.
    - `"touch opens focus the panel, others focus the first field"`: Review Focus 2.
    - `"Escape in a nested drawer closes only the top one"`
    - `"a non-modal drawer leaves the page interactive"`
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/drawer` - Expected: FAIL.
- [ ] **Step 3: Implement**, wrap the site, then the examples, panel and page, and wire it up.
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit`. In the browser, drag the demo down to dismiss it and drag Snap Points up to full. Expected: PASS, with the page receding and returning.
- [ ] **Step 5: Commit** `feat: Drawer and the receding page, with docs`.

### Task 4: Sheet

**Files:**
- Create `sheet.tsx`, `sheet.test.tsx` and `sheet.dom.test.tsx`.
- Examples:
  - `sheet-demo`: "Edit profile" with Name and Username Fields holding long values, Save changes and Close in the footer.
  - `sheet-side`: four buttons, top, right, bottom and left.
  - `sheet-no-close-button`: `showCloseButton={false}`, closed by its own Done button.
  - `sheet-floating`: `variant="floating"`.
- `customize/sheet.controls.tsx`: `side` and `variant` selects, and a `showCloseButton` switch.
- `sheet.mdx`, pointing to Drawer's "Receding page" section; Sheet's registry item depends on Drawer's for the wrapper parts.

**Interfaces:**
- Consumes: `overlay-look.ts` (Task 3), Button, Field, Input.
- Produces:
  - `Sheet` (Base UI `Drawer.Root`; it holds `side` in context, set by `SheetContent` in a layout effect, and passes `swipeDirection` from it: right to "right", left to "left", top to "up", bottom to "down");
  - `SheetTrigger`;
  - `SheetContent({ side = "right", variant = "default", showCloseButton = true }: { side?: "top" | "right" | "bottom" | "left"; variant?: "default" | "floating"; showCloseButton?: boolean } & Drawer.Popup.Props)`:
    - left and right sheets are `w-3/4 sm:max-w-sm`; top and bottom are `h-auto max-h-[85dvh]`;
    - the close button is the Dialog's, top-right;
  - `SheetHeader` (`p-6 flex flex-col gap-1.5`), `SheetFooter` (`mt-auto p-6 flex flex-col gap-2 sm:flex-row sm:justify-end`), `SheetTitle`, `SheetDescription`, `SheetClose`.

- [ ] **Step 1: Failing tests:**
  - `"the panel shares the Drawer's Recede and Floating classes"`: `overlay-look.ts`.
  - `"each side slides from its own edge and rounds only its inside corners"`
  - `"the close button is labelled and can be hidden"`
  - `"no site-only tokens"`
  - DOM:
    - `"a sheet swipes away toward its own side"`: Review Focus 3.
    - `"touch opens focus the panel"`
    - `"Escape closes it and focus returns to the trigger"`
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/sheet` - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel and page; wire it up.
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Sheet, with docs`.

### Task 5: Hover Card and Context Menu

**Files:**
- Create `hover-card.tsx`, `context-menu.tsx` and their `.test.tsx` and `.dom.test.tsx` files.
- Hover Card examples:
  - `hover-card-demo`: an `@perception-labs` link whose card shows an Avatar, the name, a two-line bio and "Joined December 2025".
  - `hover-card-trigger-delays`: delays 0, 300 and 1000ms.
  - `hover-card-positioning`: `side` and `align` combinations.
  - `hover-card-basic`
  - `hover-card-sides`: top, right, bottom, left.
- Context Menu examples:
  - `context-menu-demo`: Back, Forward and Reload with shortcuts, a More Tools submenu, checkbox items, a radio group of people, a destructive Delete.
  - `context-menu-basic`, `context-menu-submenu`, `context-menu-shortcuts` (using `Kbd`), `context-menu-groups`, `context-menu-icons`, `context-menu-checkboxes`, `context-menu-radio`, `context-menu-destructive`, `context-menu-sides`.
- `customize/hover-card.controls.tsx`: `side` and `align` selects.
- `hover-card.mdx` and `context-menu.mdx`.

**Interfaces:**
- Consumes: `popup-look.ts`, Avatar, Kbd, and Dropdown Menu's class strings (copied into `context-menu.tsx`, kept in step by `expectPopupLook`).
- Produces:
  - `HoverCard` (Base UI `PreviewCard.Root`);
  - `HoverCardTrigger` (`PreviewCard.Trigger`, taking `delay` and `closeDelay`);
  - `HoverCardContent({ side = "bottom", align = "center", sideOffset = 8 })`: the popup surface, `w-64 p-4`, its transform origin from Base UI's `--transform-origin`;
  - Context Menu's fourteen parts, named as shadcn's and mirroring Dropdown Menu's (`ContextMenuItem` takes `variant="destructive"` and `inset`). `ContextMenuTrigger` is a dashed area, `flex h-36 w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm`. Its label reads "Right click here" with a fine pointer and "Long press here" with a coarse one, using two spans switched by `pointer-coarse:`, so it never flashes.

- [ ] **Step 1: Failing tests:**
  - Hover Card: `"the card uses the popup look"`, `"the trigger is a link that works without hover"`, `"no site-only tokens"`.
  - Context Menu:
    - `"menu and items use the popup look"`
    - `"the trigger names the gesture for the pointer"`
    - `"destructive items are red and stay red when highlighted"`
    - `"no site-only tokens"`
    - DOM: `"a right click opens the menu at the pointer and Escape in a submenu closes only the submenu"`.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/hover-card src/registry/perception/ui/context-menu` - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel and pages; wire them up.
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Hover Card and Context Menu, with docs`.

### Task 6: Polish pass

- [ ] **Step 1: In the browser, on all five pages:**
  - both themes, 375px and desktop;
  - every example opens and closes, with real mouse drags on the drawers;
  - a drawer opened halfway down a long page recedes around the screen (Review Focus 1);
  - reduced motion emulated: nothing moves;
  - the console is clean;
  - nothing scrolls sideways.
- [ ] **Step 2: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build` - Expected: PASS, with all five pages static.
- [ ] **Step 3: Commit** any fixes as `fix: Batch 3 polish`.
