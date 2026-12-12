# Form Controls Batch 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the text-entry and action controls (Button, ButtonGroup, Label, the Field family, Input, InputGroup, Textarea) in the Hairline look, each installable from the registry and documented on its own page, then retire the form-controls prototype.

**Architecture:** One self-contained registry file per component in `src/registry/perception/ui/`, built on `@base-ui/react@1.9.0` parts and styled with Tailwind classes on shadcn token names (no site-only tokens, no `perceptionui` package). Each gets examples in `src/registry/perception/examples/`, entries in `registry.json` and `registry-index.ts`, and an MDX page in `content/docs/components/` using the existing `ComponentPreview`, `ComponentSource`, `PropsTable` and Customize panel. Task 1 generalizes the Dialog-only tests so every later component is held to the same rules.

**Tech Stack:** Next.js 16.5, Tailwind CSS 4.3, Base UI 1.9.0 (`button`, `input`, `field`, `fieldset`, `separator`, `form`), Lucide, Fumadocs 16, Vitest 4 (node + happy-dom), shadcn CLI 4.24.1.

**Spec:** `docs/superpowers/specs/2026-12-11-form-controls-design.md` (approved 2026-12-12). Parents: `2026-12-10-component-docs-design.md` (page format, registry), prototype values in `src/app/proto/form-controls/variants.ts` (`hairline`).

## Global Constraints

- **Field look (Input, Textarea, InputGroup):** `border border-input bg-transparent rounded-lg` (8px); hover `enabled:hover:border-foreground/25`; focus `outline-2 outline-offset-2 outline-ring` on `:focus-visible` (on the group via `has-[...:focus-visible]` for InputGroup); invalid `border-destructive` on `data-invalid` and `aria-invalid`; disabled `opacity-50 cursor-not-allowed`; transitions `transition-[border-color] duration-150 ease-out`; placeholder `text-muted-foreground`.
- **Heights:** 32px (`h-8`) with `pointer-coarse:h-11` for Input, InputGroup, default and `lg` Buttons. Text `text-base pointer-fine:text-sm` in every field.
- **Button:** variants `default` (`bg-primary text-primary-foreground hover:bg-primary/90`), `secondary` (`bg-secondary text-secondary-foreground hover:bg-secondary/80`), `outline` (`border border-input hover:bg-accent hover:text-accent-foreground`), `ghost` (`hover:bg-accent hover:text-accent-foreground`), `destructive` (`bg-destructive/15 text-destructive hover:bg-destructive/25`: white on `destructive` is 3.7:1 in dark mode, below AA), `link` (`text-foreground underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground`). Sizes `sm` 28px (`h-7 px-2.5 text-[13px]`), `default` 32px (`h-8 px-3`), `lg` 40px (`h-10 px-4`), `icon` `size-8`, `icon-sm` `size-7`, `icon-lg` `size-10`. Press `active:scale-[0.97]`, 150ms ease-out. On coarse pointers `default`/`lg`/`icon-lg` grow to 44px; `sm`, `icon`, `icon-sm` keep their size and get a centered invisible hit area at least 44px tall and wide (`pointer-coarse:before:` pseudo-element).
- **Button inside a field:** 24px (`size-6` / `h-6`), radius 4px, 32px on touch.
- **Text styles:** label `text-sm font-medium leading-5`; description `text-[13px] leading-5 text-muted-foreground`; error `text-[13px] leading-5 text-destructive` with a Lucide `CircleAlert` (`size-3.5`, `aria-hidden`) before the text.
- **Tokens:** shadcn names only (`primary`, `secondary`, `accent`, `destructive`, `input`, `ring`, `border`, `muted-foreground`, `foreground`). Never `primary-hover`, `brand`, `subtle` or other PerceptionUI extras in a registry file.
- **Registry:** each `registry:ui` item depends on `@base-ui/react@1.9.0` (plus `lucide-react` where it imports icons) and on `https://perceptionui.dev/r/utils.json`; none depends on `perceptionui` or ships CSS.
- **API:** shadcn part names; every part sets `data-slot="<kebab-name>"`; `className` always merges last through `cn`, so a user's `h-10` or `px-6` wins.
- No em dash, en dash or ellipsis character anywhere (`src/punctuation.test.ts`). Icons are Lucide only. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push.

## Review Focus

1. **A user's `className` against variant classes:** `<Button size="sm" className="h-10 px-6">`, `<Input className="h-10">`, `<InputGroup className="h-12">` must render the user's values and drop the defaults (the Dialog width bug). Pinned in Tasks 2, 3 and 6.
2. **Touch:** on coarse pointers, inputs and default/`lg` buttons are 44px; `sm` and icon buttons keep their look but get a 44px hit area; fields use 16px text. Pinned by class tests in Tasks 2, 3 and 6, and measured in the browser in Task 8.
3. **Field wiring without extra props:** clicking a `FieldLabel` focuses the control; `FieldDescription` and a shown `FieldError` are in the control's `aria-describedby`; an error appears only after submit and clears as the value becomes valid. Pinned by a DOM test in Task 5.
4. **InputGroup focus and clicks:** pressing an addon's text or icon focuses the input; pressing an `InputGroupButton` runs its action and does not move focus to the input; only the group shows a focus ring (the inner input has none); an invalid input turns the group's border red. Pinned in Task 6.
5. **Button as a link and when disabled:** `<Button render={<a href="/docs" />} nativeButton={false}>` renders an `<a>` with the button classes; a disabled Button is dimmed, ignores clicks and shows no hover. Pinned in Task 2.

---

### Task 1: Generalize the shared tests and commit the docs

**Files:**
- Modify: `src/registry/registry.test.ts`, `src/app/docs-setup.test.ts`, `src/components/docs/customize/customize.test.tsx`
- Also commit: the spec and this plan.

**Interfaces:**
- Produces: the rules every later task's component is held to. Example names are `<ui-item>-<suffix>`; the owning item is the longest `registry:ui` item name that prefixes the example name (`input-group-icon` belongs to `input-group`, not `input`).

- [ ] **Step 1: Rewrite the Dialog-specific tests as rules over all items**:
  - `registry.test.ts`: replace `"examples are one default-exported file that uses the Dialog"` with `"every example is one default-exported file that imports its own component"`: for each `registry:example`, find its owner by longest prefix, expect one file at `src/registry/perception/examples/<name>.tsx`, `export default function`, an import from `@/registry/perception/ui/<owner>`, and `registryDependencies` containing `https://perceptionui.dev/r/<owner>.json`. Add `"every component pins Base UI and depends on utils"`: each `registry:ui` item's `dependencies` contains `@base-ui/react@1.9.0` and no other `@base-ui/react` spec, and `registryDependencies` contains the utils URL. Add `"only the dialog depends on the perceptionui package or ships CSS"`. Keep `EXAMPLES` and the Dialog-specific install test as they are.
  - `docs-setup.test.ts`: add `describe("every component page")` over `content/docs/components/*.mdx`: frontmatter `title` and `description`; `## ` headings appear in this order, with Composition optional: `Installation`, `Usage`, `Composition`, `Examples`, `API reference`, `Accessibility`; a `<ComponentPreview name="<page>-demo"`; the CLI line `npx shadcn@latest add https://perceptionui.dev/r/<page>.json`; `<ComponentSource name="<page>"`; and a `<ComponentPreview name="...">` for every registry example the page owns. Add `"the Components nav lists every page alphabetically"` reading `content/docs/components/meta.json`.
  - `customize.test.tsx`: add `test.each(Object.keys(controlsIndex))("at defaults, the %s playground renders exactly its demo")` comparing `renderToStaticMarkup(def.render(defaults(def)))` with `registryIndex["<name>-demo"]`.
- [ ] **Step 2: Run** `pnpm test` - Expected: all pass (only the Dialog exists, and it already follows the rules). Then temporarily rename `dialog-demo`'s import to a sibling path and confirm the example rule fails; revert.
- [ ] **Step 3: Commit** `test: component rules that hold for every registry item` (include the spec and this plan).

### Task 2: Button

**Files:**
- Create: `src/registry/perception/ui/button.tsx`, `button.test.tsx`, `button.dom.test.tsx`; examples `button-demo`, `button-variants`, `button-sizes`, `button-with-icon`, `button-loading`, `button-link`; `src/components/docs/customize/button.controls.tsx`; `content/docs/components/button.mdx`
- Modify: `registry.json`, `src/components/docs/registry-index.ts`, `src/components/docs/customize/controls-index.ts`, `content/docs/components/meta.json`

**Interfaces:**
- Produces: `Button(props: ButtonProps)` where `ButtonProps = ButtonOwnProps & BaseButton.Props` (`@base-ui/react/button`); `interface ButtonOwnProps { variant?: "default" | "secondary" | "outline" | "ghost" | "destructive" | "link"; size?: "sm" | "default" | "lg" | "icon" | "icon-sm" | "icon-lg" }` with JSDoc `@defaultValue` on both; `buttonVariants(options?: { variant?, size?, className? }): string` returning the merged class string (used by later tasks and by future Dialog examples). Renders `data-slot="button"`, `data-variant`, `data-size`.

- [ ] **Step 1: Write the failing tests**:
  - `button.test.tsx` (string-level, via `renderToStaticMarkup` and `buttonVariants`): `"each variant carries its Hairline classes"` (one assertion per variant from Global Constraints); `"each size has its height and the coarse-pointer rule"` (`h-8 pointer-coarse:h-11` for default, `h-10 pointer-coarse:h-11` for lg, `h-7` plus `pointer-coarse:before:h-11` for sm, `size-8` plus the hit area for icon); `"a className height and padding replace the size's"` (`buttonVariants({ size: "sm", className: "h-10 px-6" })` contains `h-10 px-6`, not `h-7`, not `px-2.5`); `"no site-only tokens"` (source has no `primary-hover`, `brand`, `subtle`); `"svgs get a default size only when they have none"` (`[&_svg:not([class*='size-'])]:size-4`).
  - `button.dom.test.tsx` (happy-dom): `"renders as a link with nativeButton off"` (an `<a href="/docs">` with `data-slot="button"`); `"a disabled button ignores clicks"` (onClick not called, `data-disabled` present).
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/button` - Expected: FAIL, module not found.
- [ ] **Step 3: Implement `button.tsx`.** Base classes: `relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap select-none touch-manipulation transition-[background-color,border-color,color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-disabled:pointer-events-none data-disabled:opacity-50`, then the variant and size maps from Global Constraints, then `className`, all through `cn`. Plain maps, no `class-variance-authority`.
- [ ] **Step 4: Run** the Button tests - Expected: PASS.
- [ ] **Step 5: Examples, registry and docs.** Examples (each a real case, no lorem): `button-demo` (one default Button, "Save changes"); `button-variants` (all six in a wrapping row); `button-sizes` (sm, default, lg, then the three icon sizes with Lucide icons and `aria-label`); `button-with-icon` ("New project" with a leading `Plus`, "Continue" with a trailing `ArrowRight`, the trailing side padded 2px less); `button-loading` (a form submit that shows `LoaderCircle` with `motion-reduce:animate-none` and "Saving..." and keeps its width with `min-w-*`); `button-link` (`render={<a href="/docs" />}` with `nativeButton={false}`). `button.controls.tsx`: segmented `variant` (six) and `size` (six) on `Button`; at defaults it renders exactly `button-demo`. Registry items for `button` (deps `@base-ui/react@1.9.0`) and each example. `button.mdx` in the Dialog page's format: Usage shows the import and one Button; no Composition; API reference `<PropsTable path="src/registry/perception/ui/button.tsx" name="ButtonOwnProps" baseUi={{ part: "Button", href: "https://base-ui.com/react/components/button" }} />` and a note on `buttonVariants`; Accessibility covers Enter/Space, the focus ring, link rendering, disabled behavior and touch hit areas. Add `button` to `meta.json` in alphabetical order.
- [ ] **Step 6: Run** `pnpm test` and `pnpm exec tsc --noEmit` - Expected: all pass, including the Task 1 rules for the new page and examples.
- [ ] **Step 7: Commit** `feat: Button in the Hairline look, with docs`.

### Task 3: Label and Input

**Files:**
- Create: `src/registry/perception/ui/label.tsx`, `input.tsx`, `input.test.tsx`; examples `label-demo`, `input-demo`, `input-disabled`, `input-invalid`, `input-file`; `src/components/docs/customize/input.controls.tsx`; `content/docs/components/label.mdx`, `input.mdx`
- Modify: `registry.json`, `registry-index.ts`, `controls-index.ts`, `meta.json`

**Interfaces:**
- Produces: `Label(props: ComponentProps<"label">)` (native label, `data-slot="label"`, classes `inline-flex items-center gap-2 text-sm font-medium leading-5 select-none peer-disabled:opacity-50`); `Input(props: BaseInput.Props)` (`@base-ui/react/input`, `data-slot="input"`). Input's class string is the field look from Global Constraints plus `h-8 w-full min-w-0 px-2.5 pointer-coarse:h-11` and `file:` styles (`file:mr-3 file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground`). Later tasks copy the field look string verbatim.

- [ ] **Step 1: Write the failing tests** in `input.test.tsx`: `"Input carries the Hairline field classes"` (every class in the Global Constraints field look, `h-8`, `pointer-coarse:h-11`, `text-base pointer-fine:text-sm`); `"a className height replaces h-8"`; `"Label is a native label that passes htmlFor"`; `"no site-only tokens"` for both files.
- [ ] **Step 2: Run** - Expected: FAIL, modules missing.
- [ ] **Step 3: Implement** `label.tsx` and `input.tsx`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Examples, registry and docs.** `label-demo` (Label + Input for "Email", `type="email"`, `autoComplete="email"`); `input-demo` (Label + Input, "Workspace name", prefilled with the long prototype name); `input-disabled`; `input-invalid` (`aria-invalid` with a message under it in the error style); `input-file`. `input.controls.tsx`: toggles `disabled` and `aria-invalid` on `Input` (defaults false), rendering exactly `input-demo` at defaults. Pages: `label.mdx` (says to prefer `FieldLabel` inside a `Field`, links to it), `input.mdx` (API: "Accepts every prop of Base UI's Input" link, no own props, so no PropsTable; Accessibility: label association, 16px text on touch, focus ring, invalid state needs a text message too). `meta.json` order updated.
- [ ] **Step 6: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 7: Commit** `feat: Label and Input, with docs`.

### Task 4: Textarea

**Files:**
- Create: `src/registry/perception/ui/textarea.tsx`, `textarea.test.tsx`, `textarea.dom.test.tsx`; examples `textarea-demo`, `textarea-counter`, `textarea-submit`; `content/docs/components/textarea.mdx`
- Modify: `registry.json`, `registry-index.ts`, `meta.json`

**Interfaces:**
- Produces: `Textarea(props: ComponentProps<"textarea">)`, rendering Base UI's `Field.Control` with `render={<textarea />}` so a surrounding `Field` wires its label, description and validity; outside a `Field` it behaves as a plain textarea. `data-slot="textarea"`. Classes: the field look plus `field-sizing-content min-h-16 max-h-60 w-full resize-none px-2.5 py-1.5`. Cmd+Enter (macOS) or Ctrl+Enter submits the enclosing form with `form.requestSubmit()`, unless the caller's `onKeyDown` called `preventDefault()`.

- [ ] **Step 1: Write the failing tests**: `textarea.test.tsx`: `"Textarea carries the field look and grows with its content"` (`field-sizing-content`, `max-h-60`, `resize-none`); `textarea.dom.test.tsx`: `"Cmd+Enter and Ctrl+Enter submit the form"` (a form `onSubmit` spy fires once for each), `"plain Enter inserts a newline and does not submit"`, `"a caller that prevents default keeps the form from submitting"`, `"inside a Field, the label focuses it and the description describes it"` (wrap in Base UI `Field.Root` with `Field.Label` and `Field.Description`).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement** `textarea.tsx`, calling the user's `onKeyDown` first.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Examples, registry and docs.** `textarea-demo` (Label + Textarea, "Description", the prototype's long text); `textarea-counter` (`maxLength={280}` and a `tabular-nums` "145/280" counter beside the label, `aria-hidden` since `maxLength` already limits input); `textarea-submit` (a comment box whose hint reads "Press Cmd+Enter to post", with Ctrl on non-Apple platforms detected in an effect). `textarea.mdx` documents the shortcut under Accessibility.
- [ ] **Step 6: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 7: Commit** `feat: Textarea that grows and submits with Cmd+Enter, with docs`.

### Task 5: The Field family

**Files:**
- Create: `src/registry/perception/ui/field.tsx`, `field.test.tsx`, `field.dom.test.tsx`; examples `field-demo`, `field-validation`, `field-horizontal`, `field-disabled`, `field-fieldset`; `src/components/docs/customize/field.controls.tsx`; `content/docs/components/field.mdx`
- Modify: `registry.json` (deps `@base-ui/react@1.9.0`, `lucide-react`), `registry-index.ts`, `controls-index.ts`, `meta.json`

**Interfaces:**
- Consumes: `Input` (Task 3) and `Textarea` (Task 4) in examples only.
- Produces, all in `field.tsx`:
  - `Field(props: FieldOwnProps & BaseField.Root.Props)`, `interface FieldOwnProps { orientation?: "vertical" | "horizontal" }` (default `"vertical"`): vertical `flex flex-col gap-2`; horizontal `flex flex-row items-start justify-between gap-6` for a control beside its text. Sets `data-orientation`.
  - `FieldLabel` (`Field.Label`, label style, `data-disabled:text-muted-foreground`, `cursor-pointer` unless disabled), `FieldDescription` (`Field.Description`, description style), `FieldError` (`Field.Error`, error style with `CircleAlert`; passes `match` through; children are the message), `FieldContent` (div, `flex flex-col gap-0.5`, holds label and description beside a control), `FieldItem` (`Field.Item`, one choice in a group; needed by Batch 2's checkbox and radio groups), `FieldGroup` (div, `flex flex-col gap-5`), `FieldSet` (`Fieldset.Root`, `flex flex-col gap-5`), `FieldLegend` (`Fieldset.Legend`, label style), `FieldSeparator` (`@base-ui/react/separator`, `h-px w-full bg-border`).
  - Every part has `data-slot="field-*"`.

- [ ] **Step 1: Write the failing tests**: `field.test.tsx`: `"orientation picks the layout"`, `"FieldError shows the alert icon before its message"`, `"every part merges className last"`, `"no site-only tokens"`. `field.dom.test.tsx` (Base UI `Form` around a required `Field` + `Input`): `"clicking the label focuses the input"`; `"the description is in aria-describedby"`; `"no error before submit; after an empty submit the error shows, the input is aria-invalid, and the error joins aria-describedby"`; `"typing a valid value clears the error"`; `"a disabled Field disables its control and mutes its label"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement** `field.tsx`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Examples, registry and docs.** `field-demo` (a `Form` with "Workspace name" required + description + error "Give the workspace a name.", and a "Create workspace" Button); `field-validation` (URL slug with `pattern="[a-z0-9]+(-[a-z0-9]+)*"` and two `FieldError match=` messages: missing and pattern); `field-horizontal` (settings rows: label and description in `FieldContent` on the left, Input on the right, stacking under 480px); `field-disabled`; `field-fieldset` (`FieldSet` with `FieldLegend` "Billing address" and a `FieldGroup` of Inputs with real `autoComplete` tokens). `field.controls.tsx`: segmented `orientation` on `Field`, rendering exactly `field-demo` at defaults. `field.mdx` has a Composition tree; API reference: `PropsTable` for `FieldOwnProps` plus an "Other parts" table mapping each part to its Base UI part (or "plain div"); Accessibility: label association, describedby, validation timing (on submit, then on change), error is icon + text + border.
- [ ] **Step 6: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 7: Commit** `feat: the Field family, with docs`.

### Task 6: InputGroup

**Files:**
- Create: `src/registry/perception/ui/input-group.tsx`, `input-group.test.tsx`, `input-group.dom.test.tsx`; examples `input-group-demo`, `input-group-icon`, `input-group-password`, `input-group-textarea`; `content/docs/components/input-group.mdx`
- Modify: `registry.json` (registryDependencies also `https://perceptionui.dev/r/button.json`), `registry-index.ts`, `meta.json`

**Interfaces:**
- Consumes: `Button`/`buttonVariants` (Task 2).
- Produces:
  - `InputGroup(props: ComponentProps<"div">)`: `data-slot="input-group"`, `role="group"`; the field look moved onto the group (border, radius, hover, `has-[[data-slot=input-group-control]:focus-visible]:outline-2 ...outline-offset-2 ...outline-ring`, `has-[[data-slot=input-group-control][data-invalid],[data-slot=input-group-control][aria-invalid=true]]:border-destructive`), `flex h-8 w-full min-w-0 items-center pointer-coarse:h-11`; with a textarea inside: `has-[textarea]:h-auto has-[textarea]:flex-col has-[textarea]:items-stretch`.
  - `InputGroupInput(props: BaseInput.Props)` and `InputGroupTextarea(props: ComponentProps<"textarea">)`: `data-slot="input-group-control"`, transparent, no border, `outline-none`, field text sizes; the input `h-full min-w-0 flex-1 px-2.5`, collapsing its left padding after an inline-start addon and its right padding before an inline-end addon.
  - `InputGroupAddon(props: InputGroupAddonOwnProps & ComponentProps<"div">)`, `interface InputGroupAddonOwnProps { align?: "inline-start" | "inline-end" | "block-start" | "block-end" }` (default `"inline-start"`), `data-align`; pressing it (pointerdown on anything that is not a button, input or textarea) prevents the default and focuses the group's control.
  - `InputGroupText` (span, `text-muted-foreground`, field text sizes, `[&_svg:not([class*='size-'])]:size-4`).
  - `InputGroupButton(props: InputGroupButtonOwnProps & ButtonProps)`, `interface InputGroupButtonOwnProps { size?: "xs" | "icon-xs" }` (default `"xs"`): `Button` with `variant="ghost"` by default, `h-6 px-2 rounded-[4px] pointer-coarse:h-8` or `size-6 rounded-[4px] pointer-coarse:size-8`.

- [ ] **Step 1: Write the failing tests**: `input-group.test.tsx`: `"the group carries the field look and the control carries none"`, `"a className height on the group replaces h-8"`, `"InputGroupButton is 24px with 4px corners and 32px on touch"`, `"no site-only tokens"`. `input-group.dom.test.tsx`: `"pressing addon text focuses the input"`; `"pressing an InputGroupButton runs onClick and leaves focus where it was"`; `"an invalid input marks the group"` (group matches the destructive `has-` rule's selector via `querySelector('[data-slot=input-group-control][aria-invalid=true]')`).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement** `input-group.tsx`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Examples, registry and docs.** `input-group-demo` (the prototype's URL field: `InputGroupText` "perceptionui.dev/", the slug input, and an icon-xs copy button that swaps `Copy` for `Check` for 1.5s with `aria-label` "Copy workspace URL" / "Copied"); `input-group-icon` (search: leading `Search` icon, trailing clear `X` button that empties and refocuses the input, `type="search"`, `autoComplete="off"`); `input-group-password` (reveal toggle with `Eye`/`EyeOff`, `aria-pressed`, `autoComplete="current-password"`); `input-group-textarea` (a message box: textarea plus a `block-end` addon with a counter and a "Send" Button). `input-group.mdx`: Composition tree, `PropsTable`s for `InputGroupAddonOwnProps` and `InputGroupButtonOwnProps`, Accessibility (clicking an addon focuses the input; icon buttons need labels; 32px touch targets inside a 44px field).
- [ ] **Step 6: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 7: Commit** `feat: InputGroup with addons and inline buttons, with docs`.

### Task 7: ButtonGroup

**Files:**
- Create: `src/registry/perception/ui/button-group.tsx`, `button-group.test.tsx`; examples `button-group-demo`, `button-group-pagination`, `button-group-input`, `button-group-vertical`; `content/docs/components/button-group.mdx`
- Modify: `registry.json`, `registry-index.ts`, `meta.json`

**Interfaces:**
- Consumes: `Button` (Task 2), `Input` (Task 3) in examples.
- Produces: `ButtonGroup(props: ButtonGroupOwnProps & ComponentProps<"div">)`, `interface ButtonGroupOwnProps { orientation?: "horizontal" | "vertical" }` (default `"horizontal"`), `role="group"`, `data-slot="button-group"`, `data-orientation`; joins children: inner corners square (`rounded-l-none`/`rounded-r-none` or top/bottom when vertical), adjacent outline borders collapse (`-ml-px` / `-mt-px`), a focused child rises (`focus-visible:z-10`). `ButtonGroupSeparator(props: BaseSeparator.Props)`: `data-slot="button-group-separator"`, `w-px self-stretch bg-input` (horizontal) or `h-px` (vertical); its className can recolor it (the split button in Batch 3 passes `bg-primary-foreground/20`).

- [ ] **Step 1: Write the failing tests**: `"horizontal groups square the inner corners and collapse borders"`, `"vertical groups do the same top to bottom"`, `"a focused child sits above its neighbors"`, `"the separator follows the orientation"`, `"no site-only tokens"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement** `button-group.tsx`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Examples, registry and docs.** `button-group-demo` (outline "Archive", "Report", "Snooze"); `button-group-pagination` (icon buttons `ChevronLeft`/`ChevronRight` with labels around a "Page 3 of 12" `tabular-nums` text); `button-group-input` (Input + outline "Search" Button); `button-group-vertical` (zoom controls `Plus`/`Minus` as `icon` buttons). `button-group.mdx`: Composition, `PropsTable` for `ButtonGroupOwnProps`, Accessibility (`role="group"` needs an `aria-label`; each icon button needs its own label).
- [ ] **Step 6: Run** `pnpm test` and `tsc` - Expected: PASS.
- [ ] **Step 7: Commit** `feat: ButtonGroup, with docs`.

### Task 8: Retire the prototype and polish pass

**Files:**
- Delete: `src/app/proto/` (never committed; `src/app/brand-assets.test.ts` expects it gone)
- Modify: whatever the browser pass finds.

- [ ] **Step 1: Delete** `src/app/proto` and run `pnpm test` - Expected: all pass, including `brand-assets.test.ts`.
- [ ] **Step 2: Browser pass** on every new docs page at desktop and 375px, in dark and light: each preview renders; every example's interactions work (copy, clear, reveal, Cmd+Enter, submit errors); Customize panels update the preview and snippet; on a coarse-pointer emulation, inputs and default buttons measure 44px and fields 16px text; focus rings show on keyboard focus only; console clean. Fix anything found with a failing test first where it is testable.
- [ ] **Step 3: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build` - Expected: all pass; every new docs page is static.
- [ ] **Step 4: Commit** `chore: retire the form-controls prototype` plus any polish fixes as their own `fix:` commits.
