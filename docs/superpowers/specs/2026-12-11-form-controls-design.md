# Form controls family: design

Status: **approved by the user on 2026-12-12.** Decided from the prototype at `/proto/form-controls` on 2026-12-11.

## Intent

PerceptionUI needs the everyday controls people build forms and toolbars from: inputs, buttons, choices and pickers. They have to read as one set, so the shared look is decided once, here, and every control follows it. Once they exist, the other components' examples (the Dialog first) use them instead of hand-styled elements.

The user's brief: "line input, input group, otp input, textarea, switch, slider, field label, buttons, button groups, select, combobox, dropdown menu, field, field description, field group, field legend, checkbox, radio, radio group etc etc. whatever shadcn or base ui offers".

## The look: Hairline (chosen)

Decided values, from the user: **Hairline · radius 8px · control height 32px.**

- **Fields** have a 1px `border-input` border (translucent, so it works on any surface) and a transparent background. Hover strengthens the border to `foreground/25`. Invalid sets `border-destructive`.
- **Focus** is the neutral outline used across the site: `outline-2 outline-offset-2 outline-ring`. Composite fields (input group, OTP) show it on the whole group via `has-[:focus-visible]`.
- **Motion** is restrained: 150ms ease-out color and border transitions, buttons press to `scale(0.97)`, popups fade in 120ms. Nothing else moves. Reduced motion keeps the color and opacity changes only.
- **Selected states** use the Acid `primary` fill with `primary-foreground` marks: checkbox, radio, switch, slider range, primary button.
- **Hover on filled buttons** uses opacity on the token (`hover:bg-primary/90`, `hover:bg-destructive/90`), not the site-only `primary-hover`, so a copied Button works in any shadcn project.

### Sizes, derived from 8px and 32px

| Part | Value | Why |
|---|---|---|
| Control height | 32px (`h-8`) on fine pointers, 44px on coarse pointers | The user's 32px. Touch keeps the 44px minimum target. Applies to fields, default and `lg` buttons, toggles, OTP slots and popup items. |
| Field text | 14px on fine pointers, 16px on coarse | 16px stops iOS zooming on focus. |
| Control radius | 8px (`rounded-lg`) | The user's value. |
| Button inside a field (copy, clear, reveal) | 24px (`size-6`), radius 4px; 32px on touch | Nested radius = 8 minus the 4px inset. At 32px it would overflow the field. |
| Checkbox | 18px box, radius 4px | As in the prototype the user chose; 4px replaces the prototype's derived 3.6px. |
| Radio | 18px circle, 6px dot | As in the prototype. |
| Switch | 36 x 20px track, 16px thumb | As in the prototype. |
| Slider | 4px track, 16px thumb with a 44px hit area | |
| OTP slot | square, control height (32px, 44px on touch) | |
| Popup (select, menu, combobox) | radius 12px, 4px padding, items radius 8px | Inner radius = outer minus padding. Items are 32px tall, 44px on touch. |
| Button sizes | sm 28px, default 32px, lg 40px, plus square `icon` sizes | shadcn's size names. On touch, `default` and `lg` grow to 44px; `sm` and the `icon` sizes keep their look and get an invisible 44px hit area, so `sm` still looks smaller. |

## Approaches

The look came from a three-way prototype:

- **Hairline (chosen).** Familiar, quiet, at home next to shadcn components. The cost: it doesn't shout. The Dialog's Morph and future components carry the "get noticed" part.
- **Soft (rejected).** Filled fields, radio tiles, larger controls. Warm, but taller forms and lower field contrast on gray pages.
- **Signal (rejected).** Hairline plus motion on every state change (Acid underline on focus, self-drawing checks, springing radio dot). Memorable, but busy across a long form.
- **Depth (not prototyped).** Logo-style offset plates. Already rejected as too loud for the Dialog; louder on twenty controls.

How the controls are built follows the existing component system, so there was one sensible way:

- **One registry file per component**, under `src/registry/perception/ui/`, built on `@base-ui/react@1.9.0`, styled with Tailwind classes on shadcn token names, installable with `npx shadcn add`.
- **shadcn part names**, so a component drops into a shadcn project (`Input`, `Field`, `FieldLabel`, `SelectTrigger`, `DropdownMenuItem`, and so on).
- **One docs page per component**, using the existing preview, Code tab, Customize panel, install tabs and API tables.

## Goals

1. Every control on the list, in three batches (below), each with its docs page.
2. One shared look: the values above, and nothing re-decided per component.
3. Field anatomy that every control plugs into: label, description and error wire themselves up through Base UI's `Field`, so `aria-describedby`, `aria-invalid` and label clicks work without extra props.
4. The Dialog's examples rebuilt with `Field`, `Input` and `Button`, so the demo copy-pastes as real PerceptionUI code.

## Non-goals

- No form library integration (react-hook-form, TanStack Form) in this project. Base UI's `Form` covers submit and validation.
- No date pickers, calendars or color pickers.
- No change to the Dialog's motion or look beyond swapping its example markup.

## Anti-goals (failure even if it works)

- A control that looks like it came from a different library than its neighbors.
- A 32px control that is also 32px on a phone.
- A label that doesn't focus its control, or an error that is only red (it needs the icon and text too).
- Classes that a user's `className` can't override (the Dialog width bug: keep variant classes mergeable through `cn`).

## The batches

Base UI primitive in brackets.

**Batch 1: text entry and actions**
- `Button` [`Button`]: variants `default` (Acid), `secondary`, `outline`, `ghost`, `destructive`, `link`; sizes `sm`, `default`, `lg`, `icon`, `icon-sm`, `icon-lg`.
- `ButtonGroup`: joins buttons and dropdown triggers, with `ButtonGroupSeparator` (the split button in the prototype).
- `Label` [native `label`]: for controls outside a `Field`.
- `Field` family [`Field`, `Fieldset`, `Form`]: `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldGroup`, `FieldSet`, `FieldLegend`, `FieldContent`, `FieldSeparator`. `FieldError` shows the alert icon with its text.
- `Input` [`Input`].
- `InputGroup`: `InputGroup`, `InputGroupInput`, `InputGroupTextarea`, `InputGroupAddon`, `InputGroupText`, `InputGroupButton`. Pressing an addon focuses the input.
- `Textarea` [`Field.Control` as textarea]: grows with its content (`field-sizing: content`) up to a max height.

**Batch 2: choices**
- `Checkbox` [`Checkbox`, `CheckboxGroup`], including the indeterminate state.
- `RadioGroup`, `RadioGroupItem` [`RadioGroup`, `Radio`].
- `Switch` [`Switch`].
- `Slider` [`Slider`], single value and range.
- `Toggle`, `ToggleGroup` [`Toggle`, `ToggleGroup`].

**Batch 3: pickers and codes**
- `Select` family [`Select`].
- `Combobox` family [`Combobox`], with search, empty state and clear button.
- `DropdownMenu` family [`Menu`]: items, checkbox and radio items, submenus, separators, shortcuts.
- `InputOTP` [`OTPField`].
- `NumberField` [`NumberField`], with steppers.
- `Autocomplete` [`Autocomplete`].

**Then:** the Dialog demo and examples switch to `Field`, `Input` and `Button` at their default sizes. The Dialog's own surface, radius and motion stay as approved; its trigger and footer buttons become 32px, so the Morph grows from a 32px button instead of today's 40px one.

## Left to the builder

- Exact class strings, as long as they produce the values above.
- Which examples each docs page shows beyond its main demo (aim for 3 to 5, built from real cases like the prototype's).
- Customize-panel controls per component (for example variant and size for `Button`; disabled and invalid for `Input`).
- Test shape, following the Dialog's: render tests, a DOM test for behavior, registry and docs checks.

## Calls I made (for the user to check)

1. The family keeps shadcn's names and Button variants, so `variant="outline"` means the bordered button and `secondary` the filled neutral one.
2. Coarse pointers get 44px controls and 16px text automatically. The 32px height is desktop only.
3. Popups fade only, as in Hairline (**decided by the user on 2026-12-12**). They don't use the Dialog's Morph: it suits a dialog opened once and deliberately, not a select opened over and over. Batch 3 items carry no `perceptionui` dependency.
4. The prototype stays at `/proto/form-controls` until Batch 1 replaces it, then it is deleted.
5. "Line input" in the brief is read as the single-line `Input` (with `Textarea` as the multi-line one), not an underline-only variant.
6. Where the user set no value, the prototype they saw wins (checkbox 18px, switch 36 x 20). Only the in-field button changes, because 32px would overflow a 32px field.
7. The Dialog examples use default-size buttons and inputs (see "Then").

## Changes after approval (from the user, 2026-12-12)

The user asked for these after Batch 1 shipped. They extend the batches; nothing above is reversed.

1. **Shadcn parity for examples.** Every component page shows the examples shadcn's page for that component shows (same cases, PerceptionUI look). Examples that need a component we don't have yet arrive with that component's batch. A Field page shows every control in a Field: textarea, input, slider, switch, checkbox, radio, select, combobox, dropdown menu and popover, each as it becomes available.
2. **Button `xs` and `icon-xs` sizes**, as in shadcn: 24px, and on touch the same 44px hit area as `sm`. ButtonGroup handles them.
3. **Install commands use a package-manager select**, not tabs: the CLI and Manual tabs stay, and the npm, pnpm, yarn and bun choice inside them is a select that every block on the page shares.
4. **Loading examples render their loading state from the start**, without a click.
5. **ButtonGroup examples** include a dropdown, a popover, a nested group and an input group.
6. **The Customize panel** packs its rows closer, and Reset becomes an icon button with a tooltip.
7. **New small components** that the examples need: Spinner, Kbd, Badge and Tooltip join Batch 2; Popover joins Batch 3.

### Calls I made (for the user to check)

8. RTL examples are left out: the site is left-to-right only and shadcn's RTL examples depend on its own translation helper.
9. Examples that need a component outside this family (shadcn's checkbox Table example) are replaced by the closest case with what exists (the select-all list).
10. ToggleGroup's default `spacing` is 2 (separate items), matching shadcn's current default; `spacing={0}` joins them like a ButtonGroup.
11. Switch gets shadcn's `size` prop: `sm` is a 28 x 16px track with a 12px thumb.
12. Buttons adopt shadcn's `data-icon="inline-start" | "inline-end"` on icons, which trims the padding on that side.

## Changes after approval, second round (from the user, 2026-12-12)

13. **Invalid examples are invalid when they render**, with nothing to click first: the control is red and its `FieldError` shows. Errors that wait for submit belong in validation examples that use `Form` and `required`.
14. **Number controls in Customize panels are sliders** showing their value (Toggle Group's spacing first); named options stay selects.
15. **Tooltips have an arrow** pointing at the trigger, on whichever side they open.
16. **Batch 3 lands on `feat/form-controls-2`**, the Batch 2 branch, as one pull request.

### Calls I made (for the user to check)

17. Shadcn has no Number Field or Autocomplete pages, so those two pages show Base UI's example cases (minus virtualized lists, grids and command palettes, which need components outside this family).
18. Shadcn's Dropdown Menu "Avatar" example needs an Avatar component this family doesn't have, so it becomes an account menu with the person's name and email as its header (rule 9).
19. Popover has no arrow: it holds forms and content, and the arrow is the tooltip's signal for "this explains that".

## Focus motion (decided 2026-12-14, from the /proto/focus prototype)

- **Direction: Bloom.** On keyboard focus the 1px edge fades in and the 2px glow grows out of it, instead of both appearing at once. On blur it reverses.
- **At rest** every focusable control carries an invisible edge (`outline-1 -outline-offset-1 outline-transparent`), so the edge fades rather than popping and its width and offset never animate.
- **Timing:** `outline-color` and `box-shadow` join the control's existing transition list, so they run at its 150ms ease-out in both directions. The prototype ran 140ms in and 90ms out on `cubic-bezier(0.32, 0.72, 0, 1)`. Folding it into the control's own timing keeps one duration and one easing per component, and the difference is not visible at full speed.
- **Reduced motion:** no override. Only the edge's color and the glow's shadow change; the control itself never moves or scales, and a 150ms shadow and color change is within what reduced motion allows.
- **Cost:** in Windows forced-colors mode the transparent resting edge is drawn as a 1px line on the control's own edge, where a bordered control already has its border.
- **Not picked:**
  - Instant (the behavior before this): no moment of arrival at all.
  - Fade: the glow fades in at full width. At full speed it looks the same as Bloom.
  - Lock-on: the glow starts 8px out and tightens onto the edge. The loudest of the four; it pulses on every Tab press, which works against the subtle ring.
- At full speed the four are hard to tell apart; Bloom's growth is visible at 0.25x.
