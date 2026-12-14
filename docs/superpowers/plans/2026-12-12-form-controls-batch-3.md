# Form Controls Batch 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the pickers and codes (Popover, Select, DropdownMenu, Combobox, Autocomplete, InputOTP, NumberField) in the Hairline look, finish every example earlier batches deferred until these existed, and move the Dialog's examples onto the real Field, Input and Button.

**Architecture:** Same system as Batches 1 and 2: one registry file per component in `src/registry/perception/ui/` on `@base-ui/react@1.9.0`, examples in `src/registry/perception/examples/`, entries in `registry.json` and `registry-index.ts`, a Customize panel where it helps, and an MDX page per component. Every popup (Popover, Select, Menu, Combobox, Autocomplete) shares one surface and one item look, pinned by a shared test helper so they can't drift. Popover comes first because the other pages' examples use it; the catch-up examples and the Dialog move come last because they combine everything.

**Tech Stack:** Next.js 16.5, Tailwind CSS 4.3, Base UI 1.9.0 (`popover`, `select`, `menu`, `combobox`, `autocomplete`, `otp-field`, `number-field`), Lucide, Fumadocs 16, Vitest 4 with happy-dom.

**Spec:** `docs/superpowers/specs/2026-12-11-form-controls-design.md`: "Batch 3: pickers and codes", "Then", both "Changes after approval" sections. Shadcn's example lists were collected on 2026-12-12 from `https://ui.shadcn.com/docs/components/base/<name>.md`; Base UI's from `node_modules/@base-ui/react/docs/react/components/<name>.md`. Each task names the examples to build.

**Branch:** `feat/form-controls-2` (the user's instruction). Never push without asking.

## Global Constraints

- Everything in the Batch 1 and 2 plans' Global Constraints still holds: shadcn tokens only, `data-slot` on every part, `className` merged last through `cn` (a function className resolved against state first), `@base-ui/react@1.9.0` and the utils URL in every `registry:ui` item that imports Base UI, `lucide-react` listed exactly when imported, no `perceptionui` dependency (popups fade, no Morph), no em dash, en dash or ellipsis character, Lucide icons only, every example form handles its own submit, every formatted number pins `locale="en-US"`, commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Popup surface** (Popover, Select, Menu, Combobox, Autocomplete): `rounded-xl bg-popover p-1 text-popover-foreground`, the Dialog's light shadow stack (`shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)]`) and in dark the ring `dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]`, fade only: `transition-opacity duration-120 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0`, positioner `z-50`, `max-h-(--available-height)` with its list scrolling. Popover pads `p-4` instead of `p-1` (it holds content, not items).
- **Popup items:** `h-8 rounded-lg px-2 text-sm gap-2 pointer-coarse:h-11 pointer-coarse:text-base`, highlighted `data-highlighted:bg-accent data-highlighted:text-accent-foreground`, disabled `data-disabled:opacity-50 data-disabled:pointer-events-none`, icons `size-4 text-muted-foreground`, the selected mark a `Check` at the inline end. Separators `-mx-1 my-1 h-px bg-border`; group labels `px-2 py-1.5 text-xs text-muted-foreground`.
- **Fields** (Select trigger, Combobox and Autocomplete inputs, NumberField, OTP slots) look like `Input`: `h-8 rounded-lg border border-input bg-transparent`, `pointer-coarse:h-11`, text 14px on fine pointers and 16px on coarse (`text-[length:var(--field-text,1rem)] pointer-fine:[--field-text:0.875rem]`), hover `border-foreground/25`, invalid `border-destructive`, focus `outline-2 outline-offset-2 outline-ring` (a composite shows it on the whole field via `has-[:focus-visible]`).
- **Popup width:** Select, Combobox and Autocomplete popups are at least their anchor's width (`min-w-(--anchor-width)`).
- **Docs:** each page gets the sections the other component pages have, in the same order, and a Customize panel where named options or numbers change the look; number controls are sliders, named options selects.
- **Examples:** real cases with real copy. Invalid examples are invalid when they render. No RTL examples. No network: "async" examples resolve from a local list after a short delay.

## Review Focus

1. **Keyboard through every popup:** Enter, Space or ArrowDown opens it; arrows move the highlight; Enter picks; typeahead jumps in Select and Menu; Escape closes and returns focus to the trigger. DOM tests in Tasks 3, 4, 5 and 6.
2. **Popups inside a Dialog:** a Select opened in a Dialog shows above it and Escape closes only the Select, leaving the Dialog open. DOM test in Task 3; checked in the browser in Task 10.
3. **Filtering edge cases:** a Combobox with no matches shows its empty text; the clear button empties the input, shows the full list and keeps focus in the input; a Combobox only accepts listed values while an Autocomplete keeps free text. DOM tests in Tasks 5 and 6.
4. **One-time codes:** typing moves to the next slot, pasting a full code fills every slot, Backspace on an empty slot goes back, the first slot has `autocomplete="one-time-code"` and numeric codes `inputmode="numeric"`; letters are refused in a numeric code. DOM tests in Task 7.
5. **Numbers render the same on server and browser:** Base UI formats every NumberField value with `Intl`, so every NumberField example pins a locale (the registry rule widens to `<NumberField`); Arrow Up and Down step, the bounds disable their stepper. Tests in Task 8.

---

### Task 1: Spec and plan; the shared popup look

**Files:** Create `src/registry/popup-look.ts` (test helper, not a registry item). Commit the spec change and this plan.

**Interfaces:**
- Produces: `popupSurfaceClasses: readonly string[]` and `popupItemClasses: readonly string[]` (the Global Constraints values), and `expectPopupLook(popup: Element, options?: { item?: Element; padding?: string }): void`, which asserts the surface classes on `popup` (with `padding`, default `"p-1"`) and the item classes on `item`. Tasks 2 to 6 call it on their open popups.

- [ ] **Step 1: Write** the helper with the class lists above.
- [ ] **Step 2: Run** `pnpm test` - Expected: PASS (nothing uses it yet).
- [ ] **Step 3: Commit** `docs: Batch 3 plan; spec second round` with the helper.

### Task 2: Popover

**Files:** Create `popover.tsx`, `popover.test.tsx`, `popover.dom.test.tsx`; examples `popover-demo` (shadcn's Basic: a "Dimensions" form with width, max width, height and max height inputs), `popover-align` (start, center and end), `popover-form` (shadcn's With Form: a short feedback form with Submit, closing on submit); `popover.controls.tsx` (`side` select, `align` select); `popover.mdx`. Modify `registry.json`, `registry-index.ts`, `controls-index.ts`, `meta.json`.

**Interfaces:**
- Produces: `Popover(props: BasePopover.Root.Props)`; `PopoverTrigger` (pass a Button to `render`); `PopoverContent({ side = "bottom", sideOffset = 8, align = "center", className, ...props }: PopoverContentOwnProps & BasePopover.Popup.Props)`, `data-slot="popover-content"`, `w-72`; `PopoverHeader` (`div`, `flex flex-col gap-1`), `PopoverTitle` (Base UI Title, `text-sm font-medium`), `PopoverDescription` (Base UI Description, `text-[13px] text-muted-foreground`).

- [ ] **Step 1: Failing tests:** `"content has the popup surface, padded for content"` (`expectPopupLook(popup, { padding: "p-4" })`), `"no arrow"`, `"a className width wins"`, `"no site-only tokens"`; DOM `"the trigger opens it and Escape closes it, returning focus"`, `"title and description name and describe the popup"` (`aria-labelledby`, `aria-describedby`), `"submitting the form example closes it"`.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/popover` - Expected: FAIL.
- [ ] **Step 3: Implement** and build the examples, panel and page (the panel renders exactly `popover-demo` at defaults).
- [ ] **Step 4: Run** `pnpm test` and `pnpm exec tsc --noEmit` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Popover, with docs`.

### Task 3: Select

**Files:** Create `select.tsx`, `select.test.tsx`, `select.dom.test.tsx`; examples `select-demo` (a fruit select with placeholder "Select a fruit" inside a Field with label), `select-align-item` (shadcn's Align Item With Trigger: a switch toggling `alignItemWithTrigger`), `select-groups` (two labeled groups with a separator), `select-scrollable` (timezones, long enough to scroll, with scroll arrows), `select-disabled` (one item disabled and a disabled select), `select-invalid` (Field `invalid` with its error); `select.controls.tsx` (`size` select sm/default, `disabled`, `invalid`); `select.mdx`.

**Interfaces:**
- Produces: `Select` (Root); `SelectTrigger({ size = "default", className, children, ...props }: { size?: "sm" | "default" } & BaseSelect.Trigger.Props)` with a `ChevronsUpDown` icon (`size-4 text-muted-foreground`), `sm` is `h-7`; `SelectValue` (placeholder in `text-muted-foreground` via `data-placeholder`); `SelectContent({ alignItemWithTrigger = true, side, sideOffset = 4, align, className, children, ...props })` rendering Portal, Positioner (`z-50`), Popup, `ScrollUpArrow`, List and `ScrollDownArrow` (`ChevronUp`/`ChevronDown`); `SelectGroup`, `SelectLabel` (GroupLabel), `SelectItem` (ItemText plus `ItemIndicator` with `Check` at the end), `SelectSeparator`.

- [ ] **Step 1: Failing tests:** `"the trigger looks like an Input"`, `"sm trigger is 28px"`, `"invalid border"`, `"a className width wins"`, `"no site-only tokens"`; DOM `"Enter opens it, arrows move, Enter picks and the trigger shows the choice"`, `"typeahead jumps to the first item starting with the typed letter"`, `"Escape closes it and focus returns to the trigger"`, `"the FieldLabel names the trigger"`, `"the open popup and its items have the popup look"` (`expectPopupLook`), `"inside a Dialog, Escape closes the Select and leaves the Dialog open"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel (exactly `select-demo` at defaults), page.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Select, with docs`.

### Task 4: DropdownMenu

**Files:** Create `dropdown-menu.tsx`, its tests; examples `dropdown-menu-demo` (shadcn's Basic: "My account" with Profile, Billing, Settings, a separator and Log out), `-submenu` (Invite users with Email, Message, More), `-shortcuts` (Kbd-style shortcuts `Cmd+P` etc.), `-icons`, `-checkboxes` (Status bar, Activity bar, Panel), `-checkboxes-icons`, `-radio-group` (panel position Top, Bottom, Right), `-radio-icons`, `-destructive` (Delete project, `variant="destructive"`), `-account` (in place of shadcn's Avatar example: name and email as the header label), `-complex` (groups, submenu, checkboxes, shortcuts together); `dropdown-menu.mdx`. No Customize panel: the menu's look has no options.

**Interfaces:**
- Produces: `DropdownMenu` (Menu.Root); `DropdownMenuTrigger` (pass a Button to `render`); `DropdownMenuContent({ side = "bottom", sideOffset = 4, align = "start", className, ...props })`, `min-w-48`; `DropdownMenuGroup`; `DropdownMenuLabel({ inset })` (GroupLabel); `DropdownMenuItem({ inset, variant = "default" | "destructive" })`, destructive is `text-destructive` with `data-highlighted:bg-destructive/10`; `DropdownMenuCheckboxItem` and `DropdownMenuRadioItem` with their indicator (`Check`, or a `Circle` dot `size-2 fill-current` for radio) in a fixed 16px slot at the inline start; `DropdownMenuRadioGroup`; `DropdownMenuSeparator`; `DropdownMenuShortcut` (`span`, `ml-auto text-xs tracking-wide text-muted-foreground`); `DropdownMenuSub` (SubmenuRoot), `DropdownMenuSubTrigger` (`ChevronRight` at the end), `DropdownMenuSubContent`.

- [ ] **Step 1: Failing tests:** `"destructive items are red and tint red when highlighted"`, `"items grow to 44px on touch"`, `"no site-only tokens"`; DOM `"Enter opens it with the first item highlighted"`, `"arrows move, Enter activates and closes, focus returns to the trigger"`, `"typeahead jumps to an item"`, `"ArrowRight opens a submenu and ArrowLeft closes it"`, `"a checkbox item toggles and the menu stays open"`, `"a radio item checks one at a time"`, `"the open popup has the popup look"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, page.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: DropdownMenu, with docs`.

### Task 5: Combobox

**Files:** Create `combobox.tsx`, its tests; examples `combobox-demo` (frameworks list, shadcn's Basic), `-multiple` (chips), `-clear` (clear button), `-groups` (grouped with labels), `-custom-items` (items with an icon and a second line), `-invalid`, `-disabled`, `-auto-highlight`, `-popup` (shadcn's Popup: a button trigger with the input inside the popup), `-input-group` (the input with a leading icon addon); `combobox.controls.tsx` (`disabled`, `invalid`, `showClear`); `combobox.mdx`.

**Interfaces:**
- Produces: `Combobox` (Root); `ComboboxInput({ showTrigger = true, showClear = false, className, ...props })` drawn as an `InputGroup` (field look, trailing `ChevronsUpDown` trigger button and an `X` Clear button, each `aria-label`ed and 44px on touch); `ComboboxContent({ side, sideOffset = 4, align = "start", className, children })` (Portal, Positioner, Popup); `ComboboxList`, `ComboboxItem` (with `Check` at the end when selected), `ComboboxGroup`, `ComboboxLabel` (GroupLabel), `ComboboxSeparator`, `ComboboxEmpty` (`py-6 text-center text-sm text-muted-foreground`, shown by Base UI when nothing matches); for multiple: `ComboboxChips` (the field-look wrapper), `ComboboxChip` (`h-6 rounded-md bg-secondary px-1.5 text-xs` with a `ChipRemove` `X`), `ComboboxChipsInput`.

- [ ] **Step 1: Failing tests:** `"the input looks like an Input and grows to 16px text on touch"`, `"chips are 24px with a remove button"`, `"no site-only tokens"`; DOM `"typing filters the list"`, `"no matches shows the empty text"`, `"Enter picks the highlighted item and the input shows it"`, `"typing a value that isn't listed leaves no selection on blur"`, `"the clear button empties it, shows every item and keeps focus in the input"`, `"in multiple mode Backspace in an empty input removes the last chip"`, `"the open popup has the popup look"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel (exactly `combobox-demo` at defaults), page.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Combobox, with docs`.

### Task 6: Autocomplete

**Files:** Create `autocomplete.tsx`, its tests; examples (Base UI's cases) `autocomplete-demo` (search tags, free text allowed), `-async` (searches a local list after 300ms with a Spinner in the input), `-inline` (inline completion), `-grouped`, `-limit` (shows the first 8 matches and how many more), `-auto-highlight`; `autocomplete.mdx`. No Customize panel.

**Interfaces:**
- Consumes: Combobox's look (same input group, same list and item classes).
- Produces: `Autocomplete` (Root), `AutocompleteInput({ showClear = false })`, `AutocompleteContent`, `AutocompleteList`, `AutocompleteItem` (no selected mark: an autocomplete suggests, it doesn't select), `AutocompleteGroup`, `AutocompleteLabel`, `AutocompleteSeparator`, `AutocompleteEmpty`, `AutocompleteStatus` (the polite live region for "Searching..." and result counts).

- [ ] **Step 1: Failing tests:** `"the input looks like an Input"`, `"items have no selected mark"`, `"no site-only tokens"`; DOM `"typing shows suggestions and Enter fills the input with the highlighted one"`, `"free text stays when nothing is picked"`, `"inline mode completes the typed text"`, `"the async example shows Searching... then results"`, `"the open popup has the popup look"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, page.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Autocomplete, with docs`.

### Task 7: InputOTP

**Files:** Create `input-otp.tsx`, its tests; examples `input-otp-demo` (6 digits as two groups of 3 with a separator), `-pattern` (digits only), `-separator` (three groups of 2), `-disabled`, `-controlled` (shows "You entered: 123456" as it fills), `-invalid`, `-four-digits`, `-alphanumeric`, `-form` (verification form with Verify, handling its own submit); `input-otp.controls.tsx` (`length` slider 4 to 8, `disabled`, `invalid`); `input-otp.mdx`.

**Interfaces:**
- Produces: `InputOTP({ length, className, ...props }: BaseOTPField.Root.Props)` (`flex items-center gap-2`, `has-data-disabled:opacity-50`); `InputOTPGroup` (`div`, joins its slots: shared borders like a joined ToggleGroup, outer corners 8px); `InputOTPSlot({ index })` (OTPField.Input: square `size-8 pointer-coarse:size-11`, centered `tabular-nums`, field text sizes, focus raises the slot above its neighbors, invalid border); `InputOTPSeparator` (`Minus` icon, `aria-hidden`).

- [ ] **Step 1: Failing tests:** `"slots are square at the control height, 44px on touch"`, `"joined slots share borders and only the outer corners round"`, `"no site-only tokens"`; DOM `"typing a digit moves to the next slot"`, `"pasting a full code fills every slot"`, `"Backspace in an empty slot goes back and clears it"`, `"the first slot autofills one-time codes and numeric codes bring up the number keyboard"`, `"a numeric code refuses letters"`, `"the alphanumeric example accepts letters"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel (exactly `input-otp-demo` at defaults), page.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: InputOTP, with docs`.

### Task 8: NumberField

**Files:** Create `number-field.tsx`, its tests; examples `number-field-demo` (quantity, 1 to 99, inside a Field), `-currency` (price in USD, step 0.01), `-percent`, `-min-max` (steppers disable at the bounds), `-scrub` (drag the label to change the value), `-disabled`, `-invalid`; `number-field.controls.tsx` (`disabled`, `invalid`); `number-field.mdx`. Modify `registry.test.ts`: the locale rule also covers `<NumberField`.

**Interfaces:**
- Produces: `NumberField` (Root, `flex flex-col gap-2`); `NumberFieldGroup` (the field look as a joined row); `NumberFieldInput` (borderless inside the group, centered `tabular-nums`); `NumberFieldDecrement` and `NumberFieldIncrement` (`Minus` and `Plus`, 32px square buttons inside the group, 44px on touch, `aria-label`s "Decrease" and "Increase", `data-disabled` dims them); `NumberFieldScrubArea` (wraps a label, `cursor-ew-resize`) and its cursor.

- [ ] **Step 1: Failing tests:** `"the group looks like an Input with steppers at each end"`, `"steppers are 44px on touch"`, `"no site-only tokens"`, registry `"examples that show a formatted number pin a locale"` widened to `<NumberField` (fails on a new example without `locale`); DOM `"Arrow Up and Down step the value"`, `"the increment button adds a step"`, `"at the minimum the decrement button is disabled"`, `"the currency example shows $12.50 on the server and in the browser"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel (exactly `number-field-demo` at defaults), page.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: NumberField, with docs`.

### Task 9: Deferred examples

**Files:** examples and their pages; `registry.json`; `docs-setup.test.ts` `requiredExamples`.

- [ ] **Step 1: Failing test:** extend `requiredExamples` with every name below and every Task 2 to 8 example, each previewed on its page.
- [ ] **Step 2: Run** - Expected: FAIL for the missing names.
- [ ] **Step 3: Build:**
  - ButtonGroup: `button-group-dropdown` (Follow plus a menu of Mute, Block, Report), `button-group-select` (a currency Select joined to an amount Input), `button-group-popover` (a button with a Popover holding a short form); `button-group-split` gains its menu (the Add-to-list button opens a DropdownMenu).
  - InputGroup: `input-group-dropdown` (a search input with a DropdownMenu of search scopes in an addon).
  - Field: `field-select`, `field-combobox`, `field-dropdown` (a FieldLabel naming a DropdownMenu trigger with the choice shown), `field-popover` (a date-range-style button opening a Popover form), each in a Field with label and description.
- [ ] **Step 4: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: the examples earlier batches deferred`.

### Task 10: The Dialog moves onto Field, Input and Button

**Files:** Modify `dialog-demo`, `dialog-controlled`, `dialog-nested`, `dialog-destructive`, `dialog-scroll`, `dialog.controls.tsx`, `registry.json` (their dependencies).

- [ ] **Step 1: Failing test** in `registry.test.ts`: `"Dialog examples use the family's Button, Field and Input, not raw elements"` (no `<button` or `<input` in any `dialog-*` example or the Dialog controls file; Button, Field and Input imported where used).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Rewrite** the examples with default-size `Button`, `Field`, `FieldLabel`, `Input`; the Dialog's own surface, radius and motion don't change; `dialog-controlled` opens from code as before.
- [ ] **Step 4: Run** `pnpm test` (the Customize panel still renders exactly the demo) and `tsc` - Expected: PASS. In the browser, the Morph grows from the 32px trigger and shrinks back into it; Escape in a Select inside a Dialog closes only the Select.
- [ ] **Step 5: Commit** `feat: Dialog examples use Field, Input and Button`.

### Task 11: Polish pass

- [ ] **Step 1: Browser pass** on every new and changed page at desktop and 375px, dark and light: every popup opens, fades, sits above the page and any Dialog, and is at least its trigger's width; keyboard through each (open, arrows, typeahead, Enter, Escape returning focus); popup items and fields are 44px with 16px text on coarse-pointer emulation; combobox empty state and clear; OTP typing, paste and Backspace; number steppers and bounds; invalid examples red on load; reduced motion leaves only fades; console clean. Fix with a failing test first where testable.
- [ ] **Step 2: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build` - Expected: all pass; pages static; registry JSON generated.
- [ ] **Step 3: Commit** any fixes as `fix:` commits.
