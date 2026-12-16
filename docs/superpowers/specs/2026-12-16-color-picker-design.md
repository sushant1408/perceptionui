# Color Picker: design

Status: **approved by the user on 2026-12-16; gradients added on 2026-12-16 at the user's request** (see "Gradients"). A builder read the first version; its questions are settled below, each marked "Builder's call".

## Intent

A Color Picker for PerceptionUI that lets someone pick one color, for any use: a brand color in settings, a label color, a fill in an editor. The user pointed at Amplo's picker (amplo.ale.design) as the reference and chose a focused version of it: one color or one gradient, no contrast tools. Gradients are not a separate component: the same picker gets optional Color and Gradient tabs, and props choose solid only, gradient only, or both.

It follows the project's polish bar like every other component, and it fits the project's color philosophy: the brand palette is authored in OKLCH, so the picker keeps colors in OKLCH too.

## Goals

- Pick a color by dragging, by keyboard, by typing any CSS color, or from preset swatches.
- Show and accept hex, rgb, hsl and oklch, with transparency.
- Compose from parts like the other components (shadcn style): use only the parts you need.
- Work inline or inside a Popover opened from a swatch button, and inside a form Field.
- Feel immediate: dragging tracks the pointer with no lag at 60fps.
- Optionally pick a linear, radial or conic gradient in the same picker, on its own tab.

## Non-goals

- A separate Gradient Picker or Fill Picker component (Amplo has both). Gradients live inside this picker.
- Radial position and shape controls, repeating gradients, color hints, and more than one gradient layer.
- Contrast readouts (WCAG or APCA) and the gamut badge.
- Outputting wide-gamut colors (Display P3, Rec.2020). The picker stays in sRGB for now; keeping OKLCH inside means P3 can be added later without a rewrite.
- Saving swatches for the user. A Swatches example shows how to keep them; storing them is the app's job.

## Anti-goals (it fails even if it technically works when...)

- The color drifts as it round-trips: typing `#3b82f6`, switching to oklch and back must give `#3b82f6`.
- The hue is lost on grays: dragging to white or black and back must not snap the hue to red.
- Dragging stutters, or the thumb trails the pointer.
- Keyboard and screen-reader users can't set an exact color.

## Approaches

The user picked **A**.

- **A. OKLCH inside, built from parts on Base UI, with `culori` for the math (chosen).** Reuses Slider, Select, Number Field, Input Group and Popover. One new pinned dependency. Parsing and conversion between every CSS color syntax are handled by a tested library, and P3 can come later.
- **B. HSV inside, no dependency, our own math.** Smaller, but no OKLCH, which is out of step with the OKLCH palette, and hand-written parsing of every CSS color syntax is where pickers go subtly wrong.
- **C. A styled wrapper around `<input type="color">`.** Tiny, but the popup can't be styled, differs per browser and has no transparency. Fails the polish bar.

## Constraints

- `culori` 4.0.2, pinned exactly, imported from `culori/fn` with only the modes it needs registered, so unused color spaces aren't bundled: rgb, hsl, hsv, hwb, lab, lch, oklab, oklch and p3, which covers every color syntax in CSS Color 4 that a person would type. Its types come from `@types/culori` 4.0.1, pinned, listed under the registry item's `devDependencies`. The existing rule in `registry.test.ts` that third-party libraries are pinned exactly and listed only where imported gains both. (Builder's call.)
- Base UI primitives only, no other UI library. Tailwind v4 classes, the project's tokens, Lucide icons only.
- Project rules: Bloom focus ring on every focusable part; 44px touch targets; motion only on transform and opacity; reduced motion honored; no em dash, en dash or ellipsis character, and no curly quotes in code.

## How it works

### The color

- One color lives in the root as OKLCH: `{ l, c, h, alpha }`, with `h` kept even when `c` is 0, so grays remember their hue.
- **The picker's position is kept beside the color.** The area's two coordinates and the hue slider's hue are stored as the user left them, and the color is derived from them. So the thumb never jumps: at black an HSV area still remembers its saturation, and on a gray an OKLCH area still remembers its hue. When the color changes from outside (typing, a swatch, a new `value`), the position is recomputed from it, keeping the old hue or saturation where the new color has none. (Builder's call.)
- The hue slider controls the hue of whatever space the area uses: HSV hue for an HSV area, OKLCH hue for an OKLCH area.
- What the user sees and what `onValueChange` reports is a CSS string in the current format. Hex is lowercase `#rrggbb`, or `#rrggbbaa` when transparent, so a typed `#ABC` becomes `#aabbcc`. Typing a color in another syntax (say `rgb(...)` while the format is hex) applies the color and keeps the current format; it does not switch formats. (Builder's call.)
- **Controlled use:** when the parent passes back the string the picker just reported, the picker ignores it, so a controlled drag never re-parses a rounded value and never drifts or loses its hue. Any other `value` is applied. (Builder's call.)
- Colors outside sRGB (possible when typing `oklch()` or `color(display-p3 ...)`) are brought into sRGB by reducing chroma (`clampChroma`), keeping lightness and hue, before they are reported. The area never offers out-of-sRGB colors.
- Round-trips are exact where the format allows: a hex in, through oklch and back, gives the same hex.

### Parts

| Part | What it is |
|---|---|
| `ColorPicker` | The root. Holds the color and the format, and lays out its children. |
| `ColorPickerArea` | The 2D area with a draggable thumb. What its axes are is decided in the prototype round. |
| `ColorPickerHue` | A Slider with a hue gradient track. |
| `ColorPickerAlpha` | A Slider with a checkerboard under a transparent-to-color track. |
| `ColorPickerPreview` | A swatch of the current color over a checkerboard. |
| `ColorPickerInput` | One text field taking any CSS color: hex, rgb, hsl, oklch, named colors. |
| `ColorPickerFormat` | A Select of the formats. |
| `ColorPickerChannels` | A Number Field per channel of the current format (R G B, H S L, L C H) plus alpha. |
| `ColorPickerEyeDropper` | An icon button using the browser's EyeDropper. Renders nothing where the browser has none. |
| `ColorPickerSwatches` | A grid of preset colors to click. |
| `ColorPickerModes` | The Color and Gradient tabs. Renders nothing when `modes` has one entry. |
| `ColorPickerGradient` | The gradient controls: type, angle, and the stops bar. Renders only on the Gradient tab. |

The root's props:

- `value` / `defaultValue`: a CSS color string.
- `onValueChange(value: string, details)`: on every change, including each frame of a drag. `details` is `{ mode: "solid", color: { l, c, h, alpha } }` or `{ mode: "gradient", gradient: { type, angle, stops: [{ color, position }] } }`. (Changed from a bare color when gradients were added.)
- `onValueCommit(value: string)`: once a drag or an edit ends, for saving.
- `format` / `defaultFormat` (`"hex"` default) / `onFormatChange`: `"hex" | "rgb" | "hsl" | "oklch"`.
- `alpha` (default `true`): `false` forces full opacity, drops the alpha field from Channels, reports hex as six digits, and ignores the alpha of typed colors. `ColorPickerAlpha` renders nothing then. (Builder's call.)
- `modes` (default `["solid"]`): which tabs exist, in order. `["gradient"]` gives a gradient-only picker, `["solid", "gradient"]` both. See "Gradients".
- `disabled`, which reaches every part, and `name`, which submits the value in the current format through a hidden input.

### Behavior

- **Area:** dragging uses pointer capture and `touch-none`; clicking anywhere jumps the thumb there and starts a drag. For keyboard and screen readers the area is two hidden native range inputs, one per axis, each with its own label and value text, so the arrow keys move 1% and Shift moves 10%. The thumb has the Bloom ring when either input has keyboard focus.
- **Sliders:** the project's Slider, so keyboard, Page Up and Page Down, and touch size come with it. The thumb is filled with the current color.
- **Input:** applies on Enter or blur; an invalid value sets `aria-invalid` and Escape puts back the last good one.
- **Channels:** each field steps with the arrow keys (Shift for ten) and clamps to its range. Hue wraps.
- **Eyedropper:** shown only after mount, so the server and the browser render the same HTML.
- **Swatches:** buttons with the color's name or value as their label; the current one is marked selected.
- **In a Field:** the Field's label and description go to `ColorPickerInput`, the one control that holds the whole value; the area and sliders keep their own labels. The Field's invalid state shows on the input, and its disabled state reaches every part. (Builder's call.)
- **Performance:** a drag updates the area thumb and the slider tracks through CSS variables set on the root, not a React render per frame for every part. The area's own gradient is drawn in CSS, not a canvas, unless the prototype shows CSS can't draw the chosen area accurately.

### Docs page

Demo, then Installation, Usage, Composition, Examples, API reference and Accessibility, like the other pages. Examples:

- Inline (the whole picker).
- Popover: a swatch button that opens the picker.
- Minimal: area and hue only.
- Without transparency.
- Formats: starting in oklch.
- Swatches: presets, and adding the current color to them.
- In a form: inside a Field with a label and a description, submitted by `name`.
- Controlled: the value shown and set from outside.

A Customize panel offers the format, transparency on or off, and swatches on or off, and the Code tab follows it.

## Decided in a prototype round, before the plan

The prototype round runs after this doc is approved, and the plan waits for it. Its result is appended here, as for earlier batches.

- **The area:** a familiar saturation-by-brightness square (HSV, as in most design tools), a perceptual OKLCH area (lightness top to bottom, chroma left to right at the current hue, with the edge of sRGB drawn), or both behind a `mode` prop.
- **The layout and density:** the order of the parts, the area's size and shape, and how the inputs sit.

## Left to the builder

- Exact sizes, spacing and the checkerboard pattern, following the prototype's chosen values.
- How the hidden range inputs are labelled ("Saturation", "Brightness" or "Chroma", "Lightness"), matching the chosen area.
- Rounding per format: 0 decimals for rgb, 1 for hsl, 3 for oklch L and C, 1 for hue.

## Decided in the prototype round (2026-12-16)

Picked from `/proto/color-picker`: **Studio and Compact**, both on the familiar square.

- **Area:** saturation left to right, brightness bottom to top, at one HSV hue (`hsl(h 100% 50%)` under a white-to-clear and a clear-to-black gradient, drawn in CSS). No `mode` prop: the OKLCH area is not offered. The picker's position is kept as HSV (`h`, `s`, `v`, `alpha`), so black keeps its saturation and grays keep their hue; the color is still reported in any format, oklch included.
- **Studio is the default layout** (the demo): area on top, then a preview swatch beside stacked Hue and Alpha sliders, then the format select and value field, then a hairline and preset swatches. About 248px wide.
- **Compact is an example layout** built from the same parts: a square area with upright Hue and Alpha bars beside it, and one row of preview swatch and hex field below. So `ColorPickerHue` and `ColorPickerAlpha` take `orientation="vertical"`. The row under the area is sized by the area row, not by the field.
- **Sizes:** area 176px tall, thumbs 16px, slider bars 12px, area radius 8px, 10px of padding in Compact and 12px in Studio.
- **Sliders:** gradient tracks with a 1px inset hairline; thumbs are a 2px white ring filled with the color, and stop inside the track's ends (Base UI `thumbAlignment="edge"`). Opacity tracks sit on an 8px checkerboard.
- **Rejected, Perceptual** (an OKLCH lightness-by-chroma area with the sRGB edge drawn, and L C H A number fields): unfamiliar to most people, its shape changes with every hue, it needs a canvas redrawn on each hue change, and it's wider (304px).

## Gradients (added 2026-12-16)

The user asked for gradients inside this picker, not as a separate component: tabs at the top, Color and Gradient, each optional through props.

- **`modes`** on the root: `["solid"]` (default), `["gradient"]`, or `["solid", "gradient"]` in either order. `ColorPickerModes` shows the tabs only when there are two. The tab is controlled by the value: a gradient string opens the Gradient tab, a color the Color tab.
- **The value is still one string.** On the Gradient tab it's a CSS gradient whose stops use the current format: `linear-gradient(90deg in oklch, #89b307 0%, #3b82f6 100%)`, `radial-gradient(circle in oklch, ...)`, `conic-gradient(from 90deg in oklch, ...)`.
- **Blending is always `in oklch`**, so the middle of blue to yellow doesn't go gray. Every current browser supports it.
- **The shared parts edit the active color.** On the Color tab that's the color; on the Gradient tab it's the selected stop. So Area, Hue, Alpha, Preview, Input, Format, Channels, EyeDropper and Swatches all work on both tabs with no extra props.
- **`ColorPickerGradient`**, top to bottom: a type select (Linear, Radial, Conic) with an angle field for Linear and Conic; a bar showing the gradient with a handle per stop; and the selected stop's position as a number.
- **Stops:** click the bar to add a stop there, with the color the gradient already has at that point. Drag a handle to move it; drag it well off the bar, or press Delete or Backspace, to remove it. There are always at least two stops and at most five: with two, removing does nothing; with five, clicking the bar adds nothing and the add button is disabled (its tooltip says "Up to 5 stops"). Stops may cross while dragging; the gradient string lists them by position.
- **Keyboard:** each handle is a focusable slider (`aria-valuetext` like "Stop 2 of 3, #89b307 at 40%"). Arrows move it 1%, Shift 10%. An add button adds a stop in the middle of the widest gap, so keyboard users can add one too.
- **Switching tabs:** each tab keeps its own state for as long as the picker is mounted. The first time the Gradient tab opens, it starts as a 90deg linear gradient from the current color at 0% to a lighter shade of the same hue at 100% (a darker one when the color is already light). Going back to Color shows the last solid color.
- **Parsing a gradient `value`:** what the picker writes, plus the common hand-written forms: `to right` style directions, `deg` and `turn` angles, and stops without positions (spread evenly). A gradient the picker can't represent (repeating, several layers, radial position or size, color hints, more than five stops) is ignored like an invalid color, with a warning in development. (Builder's call.)
- **Docs:** a Gradient example (both tabs) and a Gradient only example; the Customize panel gains Modes (Color, Gradient, Both).
- **Decided in the prototype round (2026-12-16):**
  - **Handles are rings on the bar**, the same as the slider thumbs: a 16px ring with a 2px white border filled with the stop's color, centered on a 12px bar, the bar inset 8px on each side so end stops don't overhang. The selected stop gets a 2px foreground outline, offset 1px. A stop being dragged off fades to 40% and scales to 0.9 over 150ms. The bar's cursor is `copy`, a handle's `grab`. Rejected: pins under a taller bar (Figma style), which needed 16px more height and read as a second control.
  - **At most five stops** (the user's call).
  - **Studio, gradient tab:** tabs, then the stops bar with a ghost add button (`Plus`, `icon-sm`) to its right, then one row of type select (flex), angle (72px, `RotateCw` icon in front) and the stop's position (68px, `%` after it), then a hairline, then the usual square, sliders, value field and swatches. Studio is 264px wide on both tabs, so switching tabs never changes the popover's width.
  - **Compact, gradient tab:** tabs (12px text), the stops bar and add button, the square with upright bars, the preview and hex row, then the type, angle and position row at the bottom. The angle field drops the icon for a `deg` suffix (56px) and position is 56px, so "Linear" fits. Every row is sized by the square's row.

