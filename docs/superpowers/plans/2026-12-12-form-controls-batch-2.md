# Form Controls Batch 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the choice controls (Checkbox, RadioGroup, Switch, Slider, Toggle, ToggleGroup) and the small parts shadcn's examples lean on (Spinner, Kbd, Badge, Tooltip), apply the user's docs fixes (package-manager select, static loading states, a tighter Customize panel, Button `xs` sizes), and bring every existing page's examples up to shadcn's list where the needed components exist.

**Architecture:** Same system as Batch 1: one registry file per component in `src/registry/perception/ui/` on `@base-ui/react@1.9.0` (Spinner, Kbd and Badge use plain elements), Tailwind classes on shadcn tokens, examples in `src/registry/perception/examples/`, entries in `registry.json` and `registry-index.ts`, an MDX page per component. The Batch 1 rules in `registry.test.ts`, `docs-setup.test.ts` and `customize.test.tsx` apply to every new item. Infrastructure first (Tasks 1 to 6), then the choice controls (7 to 12), then the catch-up examples that combine them (13 to 15).

**Tech Stack:** Next.js 16.5, Tailwind CSS 4.3, Base UI 1.9.0 (`checkbox`, `checkbox-group`, `radio-group`, `radio`, `switch`, `slider`, `toggle`, `toggle-group`, `tooltip`, `select`), Lucide, Fumadocs 16, Vitest 4.

**Spec:** `docs/superpowers/specs/2026-12-11-form-controls-design.md`, sections "Batch 2: choices" and "Changes after approval". Shadcn's example lists per component were collected on 2026-12-12 from `https://ui.shadcn.com/docs/components/<name>.md`; each task names the examples to build.

## Global Constraints

- Everything in the Batch 1 plan's Global Constraints still holds: shadcn tokens only, `data-slot` on every part, `className` merged last through `cn` (a function className resolved against state first), `@base-ui/react@1.9.0` and the utils URL in every `registry:ui` item that imports Base UI, `lucide-react` listed exactly when imported, no `perceptionui` dependency, no em dash, en dash or ellipsis character, Lucide icons only, commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, never push.
- **Selected state:** `bg-primary border-primary text-primary-foreground` (checkbox checked and indeterminate, radio checked, switch checked, slider range).
- **Sizes:** checkbox 18px box (`size-[18px]`), radius 4px; radio 18px circle, 6px dot; switch `default` track 36 x 20px with a 16px thumb, `sm` 28 x 16px with a 12px thumb; slider track 4px, thumb 16px with a 44px hit area; Button and Toggle `xs` 24px (`h-6`), `sm` 28px, `default` 32px, `lg` 40px.
- **Unselected look:** checkbox and radio `border border-input bg-transparent`, hover `border-foreground/25` when enabled and unselected, invalid `border-destructive`; switch track unchecked `bg-input`.
- **Focus:** `outline-2 outline-offset-2 outline-ring` on `:focus-visible` (slider: on the thumb via `has-[:focus-visible]`).
- **Motion:** 150ms ease-out color and border transitions; the switch thumb slides with `transition-[translate] duration-150 ease-out motion-reduce:transition-none`; tooltips fade 120ms; nothing else moves. Toggles don't scale on press.
- **Touch:** a `FieldItem` row is at least 44px tall on coarse pointers; switch and slider thumb get a centered 44px hit area; Button and Toggle `xs`, `sm` and icon sizes keep their look with Button's 44px hit area; joined groups grow their items to 44px instead.
- **Examples:** each example is a real case with real copy, never lorem. Loading examples render the loading state on first render, with no timer or click. No RTL examples. Slider readouts join ranges with `" - "`.

## Review Focus

1. **Labels toggle their control:** clicking the label text of a checkbox, radio or switch changes it; a group in a `FieldSet` is named by its legend; a required checkbox shows its `FieldError` after submit. Pinned by DOM tests in Tasks 7, 8 and 9.
2. **Keyboard:** Space toggles checkbox and switch; arrows move the radio selection; arrows, Page Up/Down and Home/End move a slider thumb; arrows move focus in a toggle group; a tooltip opens on keyboard focus. Pinned by DOM tests in Tasks 6, 8, 10 and 12.
3. **Touch:** rows 44px, switch and thumbs with 44px hit areas, `xs` buttons and toggles with 44px hit areas, joined groups grown and not overlapping. Class tests per task, measured in the browser in Task 16.
4. **Range slider:** each thumb has its own label, thumbs can't cross, the readout reads "20 - 80". Pinned in Task 10.
5. **Package-manager select:** choosing pnpm changes every install block on the page and is remembered on the next page; Copy page still produces a plain `npx` command; no flash of the wrong manager after load (render npm on the server, switch after hydration without layout shift). Pinned in Task 2, checked in the browser in Task 16.

---

### Task 1: Choice rows grow on touch; commit the spec and plan

**Files:** Modify `src/registry/perception/ui/field.tsx` (`FieldItem`), `field.test.tsx`. Also commit the spec change and this plan.

- [ ] **Step 1: Failing test** `"a choice row is 44px tall on touch"`: `FieldItem` has `pointer-coarse:min-h-11`.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/field` - Expected: FAIL.
- [ ] **Step 3: Add** the class; run `pnpm test` - Expected: PASS.
- [ ] **Step 4: Commit** `feat: choice rows are 44px tall on touch`.

### Task 2: Install commands with a package-manager select

**Files:**
- Create: `src/components/docs/docs-select.tsx` (the Customize panel's select, extracted), `src/components/docs/install-command.tsx`, `install-command.test.tsx`
- Modify: `customize-panel.tsx` (uses `DocsSelect`), `src/components/mdx.tsx` (registers `InstallCommand`), every `content/docs/**/*.mdx` with a ```` ```npm ```` fence, `copy-markdown.ts`, `src/app/docs-setup.test.ts`

**Interfaces:**
- Produces: `DocsSelect(props: { label: string; value: string; options: readonly string[]; onValueChange: (value: string) => void; className?: string })`, Base UI Select in the panel's current look. `InstallCommand(props: { command: string })` where `command` is written for npm (`npx shadcn@latest add ...` or `npm install ...`): a code block with a header holding a compact `DocsSelect` labelled "Package manager" (npm, pnpm, yarn, bun) and a copy button; conversions `npx` to `pnpm dlx` / `yarn dlx` / `bunx --bun`, `npm install` to `pnpm add` / `yarn add` / `bun add`. The choice lives in `localStorage["pm"]` behind a `useSyncExternalStore` store, so every block on the page changes together and the next page remembers it; the server renders npm.

- [ ] **Step 1: Failing tests** in `install-command.test.tsx`: `"converts npx and npm install for each manager"` (a pure `toManager(command, manager)` table); `"choosing pnpm changes every block on the page"` (two blocks, select pnpm in one, both show `pnpm dlx`); `"the server renders npm"`. In `docs-setup.test.ts`: `"pages use InstallCommand, not npm fences"` (no ```` ```npm ```` in any MDX) and change the CLI-line rules to expect `<InstallCommand command="npx shadcn@latest add https://perceptionui.dev/r/<page>.json" />`. In `copy-markdown` tests: `"Copy page turns InstallCommand into a bash block"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement** both components, swap every fence, teach `toCopyMarkdown` the new tag.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: install commands pick the package manager from a select`.

### Task 3: Button `xs` sizes and icon padding

**Files:** Modify `button.tsx`, `button.test.tsx`, `button-group.tsx`, `button-group.test.tsx`, `button-sizes.tsx`, `button-with-icon.tsx`, `button.controls.tsx`, `input-group.tsx` (its xs button builds on Button's).

**Interfaces:**
- Produces: `ButtonOwnProps["size"]` adds `"xs"` (`h-6 gap-1 rounded-md px-2 text-xs` plus the touch hit area) and `"icon-xs"` (`size-6 rounded-md` plus the hit area). Icons marked `data-icon="inline-start"` or `"inline-end"` trim that side's padding: `has-data-[icon=inline-start]:pl-2.5 has-data-[icon=inline-end]:pr-2.5` for default (and the matching step for each size). ButtonGroup grows `xs` and `icon-xs` to 44px on touch like `sm`.

- [ ] **Step 1: Failing tests**: `"xs is 24px with a 44px touch hit area"`, `"icon-xs is a 24px square"`, `"an inline-end icon trims the end padding"`, `"grouped xs buttons grow to 44px on touch"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; `button-sizes` shows xs/icon-xs, sm/icon-sm, default/icon, lg/icon-lg side by side (shadcn's Size example); `button-with-icon` uses `data-icon`; the Customize size select adds `xs`.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Button xs and icon-xs sizes, and data-icon padding`.

### Task 4: Spinner, Kbd and Badge

**Files:** Create `spinner.tsx`, `kbd.tsx`, `badge.tsx` with tests; examples `spinner-demo`, `spinner-sizes`, `spinner-button`, `kbd-demo`, `kbd-group`, `badge-demo`, `badge-variants`, `badge-with-icon`; pages `spinner.mdx`, `kbd.mdx`, `badge.mdx`. Modify `registry.json`, `registry-index.ts`, `meta.json`, `button-loading.tsx` (renamed `button-spinner`), `button.mdx`.

**Interfaces:**
- Produces: `Spinner(props: ComponentProps<"svg">)`: Lucide `LoaderCircle`, `role="status"`, `aria-label="Loading"`, `size-4 animate-spin motion-reduce:animate-none`, `data-slot="spinner"`. `Kbd(props: ComponentProps<"kbd">)`: `inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-[4px] bg-muted px-1 font-sans text-xs font-medium text-muted-foreground select-none`, `data-slot="kbd"`; `KbdGroup` (`inline-flex items-center gap-1`). `Badge(props: BadgeOwnProps & useRender props)`, `interface BadgeOwnProps { variant?: "default" | "secondary" | "destructive" | "outline" }`: `inline-flex h-5 items-center gap-1 rounded-md px-2 text-xs font-medium whitespace-nowrap [&_svg]:size-3`, default `bg-primary text-primary-foreground`, secondary `bg-secondary text-secondary-foreground`, destructive `bg-destructive/15 text-destructive`, outline `border border-input text-foreground`; renders a `span` and accepts `render` for links (Base UI `useRender`).

- [ ] **Step 1: Failing tests**: Spinner `"announces itself and stops spinning with reduced motion"`; Kbd `"a key cap in muted text"`; Badge `"each variant"`, `"a className wins"`; `button.dom.test.tsx` `"the spinner example shows its loading state on first render"` (renders a disabled Button containing `[data-slot=spinner]` without interaction).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; `button-spinner` (shadcn's Spinner example): two disabled Buttons, "Generating" with a start Spinner and "Downloading" with an end Spinner, static. Delete `button-loading`.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Spinner, Kbd and Badge, with docs; loading examples start loading`.

### Task 5: Tooltip

**Files:** Create `tooltip.tsx`, `tooltip.test.tsx`, `tooltip.dom.test.tsx`; examples `tooltip-demo`, `tooltip-side`, `tooltip-shortcut`, `tooltip-disabled`; `tooltip.mdx`. Modify `registry.json` (registryDependencies `button`, `kbd` for examples), `registry-index.ts`, `meta.json`, `src/app/layout.tsx` or the docs provider (one `TooltipProvider` at the root).

**Interfaces:**
- Produces: `TooltipProvider` (Base UI `Tooltip.Provider`, `delay={500}` default so the first tooltip waits and neighbors open at once), `Tooltip` (Root), `TooltipTrigger` (Trigger, `data-slot="tooltip-trigger"`), `TooltipContent(props: { side?, sideOffset? = 6, align? } & Popup props)`: Portal, Positioner and Popup in one, `data-slot="tooltip-content"`, `z-50 rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-sm`, fade `transition-opacity duration-120 data-starting-style:opacity-0 data-ending-style:opacity-0`, max width `max-w-64 text-balance`.

- [ ] **Step 1: Failing tests**: `"content is a small inverted label that fades"`; DOM `"keyboard focus opens it and Escape closes it"`, `"the trigger is described by the tooltip while open"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; examples are shadcn's: demo ("Add to library" on an outline Button), side (four Buttons, one per side), shortcut (an icon-sm Save Button whose tooltip shows `Kbd` "S"), disabled (a disabled Button wrapped in a `span` trigger with `tabIndex={0}`). Page Accessibility: tooltips are hints, never the only label; not shown on touch.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Tooltip, with docs`.

### Task 6: A tighter Customize panel

**Files:** Modify `customize-panel.tsx`, `customize.test.tsx`.

- [ ] **Step 1: Failing tests**: `"Reset is an icon button with a tooltip"` (a `Button` `size="icon-xs"` `variant="ghost"` with `RotateCcw`, `aria-label="Reset"`, inside a `TooltipTrigger`); `"toggle rows are 32px apart from their neighbors"` (row `min-h-8`, `pointer-coarse:min-h-11`, panel `gap-2`).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; the header keeps its height whether or not Reset shows (Reset stays mounted and is hidden with `invisible` when nothing changed, so nothing shifts).
- [ ] **Step 4: Run** `pnpm test` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: a tighter Customize panel with an icon Reset`.

### Task 7: Checkbox and CheckboxGroup

**Files:** Create `checkbox.tsx`, `checkbox.test.tsx`, `checkbox.dom.test.tsx`; examples `checkbox-demo`, `checkbox-basic`, `checkbox-description`, `checkbox-invalid`, `checkbox-disabled`, `checkbox-group-list` (FieldSet list, two checked), `checkbox-select-all` (in place of shadcn's Table example), `checkbox-card`; `checkbox.controls.tsx`; `checkbox.mdx`. Modify `registry.json`, `registry-index.ts`, `controls-index.ts`, `meta.json`.

**Interfaces:**
- Produces: `Checkbox(props: BaseCheckbox.Root.Props)`, `data-slot="checkbox"`, indicator `data-slot="checkbox-indicator"` showing `Check` when checked and `Minus` when indeterminate (`size-3.5`, `strokeWidth={3}`, `aria-hidden`), picked from Base UI's state; `CheckboxGroup(props: BaseCheckboxGroup.Props)`, `data-slot="checkbox-group"`, `flex flex-col gap-3`. Root classes: `peer relative inline-flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border border-input bg-transparent transition-[background-color,border-color] duration-150 ease-out not-data-disabled:not-data-checked:not-data-indeterminate:hover:border-foreground/25` plus focus, invalid, disabled and selected classes.

- [ ] **Step 1: Failing tests**: `"18px box with 4px corners"`, `"checked and indeterminate fill with primary"`, `"invalid border"`, `"a className size wins"`, `"no site-only tokens"`; DOM `"clicking the label text checks it"`, `"Space toggles it"`, `"a required checkbox shows its error after submit"`, `"select-all is mixed with some checked and toggles all"` (`aria-checked="mixed"`, Minus shown; click checks all; click clears all).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement** and build the examples (the demo is shadcn's: four rows, one with a description, one disabled, one card-style); panel toggles `disabled` and `invalid`, rendering exactly `checkbox-demo` at defaults.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Checkbox and CheckboxGroup, with docs`.

### Task 8: RadioGroup

**Files:** Create `radio-group.tsx` with tests; examples `radio-group-demo`, `radio-group-description`, `radio-group-card`, `radio-group-fieldset`, `radio-group-disabled`, `radio-group-invalid`; `radio-group.controls.tsx`; `radio-group.mdx`.

**Interfaces:**
- Produces: `RadioGroup(props: BaseRadioGroup.Props)`, `data-slot="radio-group"`, `flex flex-col gap-3`; `RadioGroupItem(props: BaseRadio.Root.Props)`, `data-slot="radio-group-item"`, an 18px circle with Checkbox's state classes, indicator a 6px `bg-primary-foreground` dot (`data-slot="radio-group-indicator"`).

- [ ] **Step 1: Failing tests**: `"an 18px circle with a 6px dot"`, `"checked fills with primary"`, `"a className size wins"`; DOM `"clicking a label selects its radio"`, `"arrow keys move the selection"`, `"a FieldSet legend names the group"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; demo "Default / Comfortable / Compact" density; card is shadcn's Choice Card (each option a `FieldLabel` wrapping a `Field`, selected card `has-data-checked:border-primary`). Panel: select `orientation`, toggle `disabled`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: RadioGroup, with docs`.

### Task 9: Switch

**Files:** Create `switch.tsx` with tests; examples `switch-demo`, `switch-description`, `switch-card`, `switch-disabled`, `switch-invalid`, `switch-sizes`; `switch.controls.tsx`; `switch.mdx`. Modify `customize-panel.tsx` (its toggles use this Switch).

**Interfaces:**
- Produces: `Switch(props: SwitchOwnProps & BaseSwitch.Root.Props)`, `interface SwitchOwnProps { size?: "sm" | "default" }`, `data-slot="switch"`, `data-size`; default track `h-5 w-9 p-0.5`, thumb `size-4 data-checked:translate-x-4`; sm track `h-4 w-7 p-0.5`, thumb `size-3 data-checked:translate-x-3`; track `rounded-full bg-input data-checked:bg-primary`, thumb `rounded-full bg-background shadow-[0_1px_2px_rgb(0_0_0/0.2)]`, invalid `data-invalid:ring-1 data-invalid:ring-destructive`, 44px touch hit area.

- [ ] **Step 1: Failing tests**: `"default and sm sizes"`, `"the thumb doesn't slide with reduced motion"`, `"44px hit area on touch"`; DOM `"clicking the label toggles it"`, `"Space toggles it"`; `customize.test.tsx` `"Customize toggles use the registry Switch"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; demo "Airplane mode"; description and card follow shadcn (MFA, "Share across devices" cards). Panel toggles `disabled` and `size` select.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Switch with sm and default sizes, with docs`.

### Task 10: Slider

**Files:** Create `slider.tsx` with tests; examples `slider-demo`, `slider-range`, `slider-multiple`, `slider-vertical`, `slider-controlled`, `slider-disabled`; `slider.controls.tsx`; `slider.mdx`.

**Interfaces:**
- Produces: `Slider(props: SliderOwnProps & BaseSlider.Root.Props)`, `interface SliderOwnProps { thumbLabels?: readonly string[] }`; renders Root (`data-slot="slider"`, `flex w-full flex-col gap-2`), its `children` (for `SliderLabel` and `SliderValue`), Control (`relative flex h-5 w-full items-center touch-pan-y select-none pointer-coarse:h-11`, vertical `h-full w-5 flex-col touch-pan-x`), Track (`h-1 rounded-full bg-input`), Indicator (`bg-primary`), one Thumb per value (`size-4 rounded-full border border-primary bg-background shadow-sm`, focus via `has-[:focus-visible]`, 44px `before:` hit area, `index` when the value is an array, `aria-label` from `thumbLabels`). `SliderLabel` (Base UI `Slider.Label`, label style). `SliderValue` (Base UI `Slider.Value`, `text-sm tabular-nums text-muted-foreground`; with no children, values joined by `" - "`).

- [ ] **Step 1: Failing tests**: `"track, range and thumb sizes"`, `"44px tall control on touch"`, `"a range renders labelled thumbs"`, `"SliderValue joins a range with a hyphen"`; DOM `"arrows, Page Up and End move the thumb"` (50: ArrowRight 51, PageUp 61, End 100), `"range thumbs can't cross"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; examples are shadcn's: demo (75), range ([25, 50]), multiple (three thumbs), vertical (two side by side in `h-40`), controlled ("Temperature" 0 to 1, step 0.1, live value), disabled. Panel: select `kind` (single, range), toggle `disabled`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Slider with single, range and vertical values, with docs`.

### Task 11: Toggle

**Files:** Create `toggle.tsx` with tests; examples `toggle-demo`, `toggle-outline`, `toggle-with-text`, `toggle-sizes`, `toggle-disabled`; `toggle.controls.tsx`; `toggle.mdx`.

**Interfaces:**
- Produces: `Toggle(props: ToggleOwnProps & BaseToggle.Props)`, `interface ToggleOwnProps { variant?: "default" | "outline"; size?: "xs" | "sm" | "default" | "lg" }`, `toggleVariants(options?)`, `data-slot="toggle"`. Base `relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap text-muted-foreground select-none touch-manipulation transition-[background-color,border-color,color] duration-150 ease-out hover:bg-accent/60 hover:text-foreground data-pressed:bg-accent data-pressed:text-accent-foreground` plus focus, disabled and svg sizing; `outline` adds `border border-input`; sizes match Button's heights with `min-w-*` instead of fixed widths and the same touch rules.

- [ ] **Step 1: Failing tests**: `"pressed uses the accent fill, unpressed is muted"`, `"sizes and touch rules"`, `"outline border"`, `"no press scale"`, `"a className wins"`; DOM `"clicking toggles aria-pressed"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; demo is shadcn's (outline sm "Bookmark" with icon), outline (Italic, Bold), with text, sizes, disabled. Panel: selects `variant` and `size`, toggle `disabled`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Toggle, with docs`.

### Task 12: ToggleGroup

**Files:** Create `toggle-group.tsx` with tests; examples `toggle-group-demo`, `toggle-group-outline`, `toggle-group-sizes`, `toggle-group-spacing`, `toggle-group-vertical`, `toggle-group-disabled`, `toggle-group-custom`; `toggle-group.controls.tsx`; `toggle-group.mdx`. registryDependencies include `toggle.json`.

**Interfaces:**
- Consumes: `toggleVariants`, `ToggleOwnProps`.
- Produces: `ToggleGroup(props: ToggleGroupOwnProps & BaseToggleGroup.Props)`, `interface ToggleGroupOwnProps extends ToggleOwnProps { spacing?: 0 | 1 | 2 }` (default `2`, shadcn's current default), `data-slot="toggle-group"`, `data-spacing`; items get `variant` and `size` through context; `ToggleGroupItem(props: ToggleOwnProps & BaseToggle.Props)` whose own props win. `spacing={0}` joins items like ButtonGroup (square inner corners, `-ml-px`/`-mt-px` for outline, `z-10` on focus, 44px items on touch with no extra hit area); 1 and 2 are `gap-1` and `gap-2`.

- [ ] **Step 1: Failing tests**: `"items take the group's variant and size"`, `"an item's own size wins"`, `"spacing 0 joins, spacing 2 separates"`, `"vertical joins top to bottom"`, `"joined items are 44px on touch"`; DOM `"single selection presses one at a time"`, `"multiple keeps several pressed"`, `"arrow keys move focus"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**; examples are shadcn's: demo (outline, multiple, Bold/Italic/Underline), outline ("All / Missed"), sizes, spacing, vertical, disabled, custom ("Font weight" tiles of "Aa" in four weights with `FieldLabel` and `FieldDescription`). Panel: selects `variant`, `size`, `spacing`, toggle `multiple`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: ToggleGroup, with docs`.

### Task 13: Button and ButtonGroup catch-up examples

**Files:** examples and their pages; `registry.json` dependencies for each.

- [ ] **Step 1: Failing test** in `docs-setup.test.ts`: `"each page shows shadcn's examples"`: a table `{ button: [...], "button-group": [...], ... }` of required example names (filled in this task and Tasks 14 and 15), each previewed on its page.
- [ ] **Step 2: Run** - Expected: FAIL for the missing names.
- [ ] **Step 3: Build**: Button `button-icon`, `button-rounded`, `button-as-link` (rename of `button-link`); ButtonGroup `button-group-orientation`, `button-group-sizes`, `button-group-nested` (icon group next to an InputGroup with a Tooltip on a trailing voice icon button), `button-group-separator`, `button-group-split`, `button-group-input-group` (an InputGroup with a Tooltip-wrapped toggle button). The dropdown, select and popover examples land in Batch 3.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Button and ButtonGroup examples match shadcn's`.

### Task 14: Input and InputGroup catch-up examples

- [ ] **Step 1: Extend** the required-examples table for `input` and `input-group`; run - Expected: FAIL.
- [ ] **Step 2: Build**: Input `input-basic`, `input-field`, `input-field-group` (Name and Email with Reset and Submit), `input-inline`, `input-grid`, `input-required` (a destructive asterisk, `aria-hidden`, plus `required`), `input-badge` ("Beta" Badge in the label), `input-input-group` ("https://" text and an info icon with a Tooltip), `input-button-group`. InputGroup `input-group-align` (inline-start, inline-end, block-start, block-end), `input-group-text` ($, https://, .com, @company.com, and a textarea counter), `input-group-button` (copy, favorite toggle, search), `input-group-kbd` (Search with `Kbd` "Cmd K"), `input-group-spinner` (static, four rows, some reading "Saving..."), `input-group-code` (an editor textarea with toolbars and a "Run" button). The dropdown example and the popover button land in Batch 3; shadcn's "Custom Input" (a third-party autosize textarea) is covered by `field-sizing`, so it is left out.
- [ ] **Step 3: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 4: Commit** `feat: Input and InputGroup examples match shadcn's`.

### Task 15: Field, Textarea and Label catch-up examples

- [ ] **Step 1: Extend** the table for `field`, `textarea`, `label`; run - Expected: FAIL.
- [ ] **Step 2: Build**: Field `field-input`, `field-textarea`, `field-slider` (a price range with values in the description), `field-checkbox` (legend, four checkboxes, separator, a content-style checkbox), `field-radio`, `field-switch` (horizontal MFA row), `field-choice-card`, `field-group` (two FieldSets of checkboxes split by `FieldSeparator`), `field-responsive` (orientation that stacks under a container width). The payment-form demo, `field-select`, combobox, dropdown menu and popover examples land in Batch 3. Textarea `textarea-field`, `textarea-disabled`, `textarea-invalid`, `textarea-button`. Label: the demo becomes a Checkbox with "Accept terms and conditions"; `label-field`.
- [ ] **Step 3: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 4: Commit** `feat: Field, Textarea and Label examples match shadcn's`.

### Task 16: Polish pass

- [ ] **Step 1: Browser pass** on every new and changed page at desktop and 375px, dark and light: previews render; every example works (label clicks, select-all, radio and slider keys, toggle groups, tooltips on hover and keyboard focus); the package-manager select switches every block, survives a reload and shifts nothing; Customize rows are tighter and Reset shows its tooltip; on coarse-pointer emulation rows are 44px, switches, thumbs, `xs` buttons and toggles have 44px hit areas and joined groups don't overlap; the slider range reads "20 - 80"-style values; loading examples are loading on load; reduced motion stops the switch slide and spinners; console clean. Fix with a failing test first where testable.
- [ ] **Step 2: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build` - Expected: all pass; pages static; registry JSON generated.
- [ ] **Step 3: Commit** any fixes as `fix:` commits.
