# Color Picker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a Color Picker built from parts, with optional Color and Gradient tabs, in the Studio layout the user picked (Compact as an example), with a docs page showing every example the spec lists.

**Architecture:** The color math lives in a registry lib, `src/registry/perception/lib/color.ts`, on culori: parsing, formatting, gradients. The component, `src/registry/perception/ui/color-picker.tsx`, is a root holding state in React context plus parts that read and write it. The area is CSS gradients over two hidden range inputs; Hue and Alpha are Base UI Sliders with gradient tracks; the gradient editor is a bar of ring handles. Wiring as for every component: `registry.json`, `registry-index.tsx`, a Customize panel, an MDX page.

**Tech Stack:** Next.js 16.5, Tailwind CSS 4.3, Base UI 1.9.0, culori 4.0.2 (`culori/fn`), Lucide, Fumadocs 16, Vitest 4 with happy-dom.

**Spec:** `docs/superpowers/specs/2026-12-16-color-picker-design.md`, including "Decided in the prototype round" and "Gradients". The prototype's code was deleted; its numbers are in the spec.

**Branch:** `feat/layout-motion` (unpushed; the user keeps work on one branch). Never push without asking.

## Global Constraints

- Everything in the earlier plans' constraints holds: shadcn token names only, `data-slot` on every part, `className` merged last through `cn`, the utils URL in every `registry:ui` item, `lucide-react` listed exactly when imported, plain punctuation (no em dash, en dash, ellipsis character or curly quotes; `&apos;` and `&quot;` in JSX text), Lucide icons only, Bloom focus on every focusable part (`outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20`), 44px touch targets, motion only on transform and opacity, reduced motion honored, no `next/*` imports in registry code, commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **culori 4.0.2** and **@types/culori 4.0.1**, pinned exactly (already in `package.json`, uncommitted). Import only from `culori/fn`; register rgb, hsl, hsv, hwb, lab, lch, oklab, oklch, p3. Import `useMode` as `registerMode` (the React hooks lint rule mistakes it for a hook).
- **Sizes, from the prototype:** area 176px tall (`h-44`), 8px radius; thumbs 16px with a 2px white border, `shadow-[0_0_0_1px_oklch(0_0_0/0.25),0_1px_3px_oklch(0_0_0/0.3)]`, filled with the color; slider bars 12px with a 1px inset hairline (`oklch(0_0_0/0.1)`, dark `oklch(1_0_0/0.1)`); slider thumbs stop inside the track (`thumbAlignment="edge"`); alpha on an 8px checkerboard. Studio root 264px (`w-66`), `gap-3`, 12px padding in the examples.
- **Gradients:** at least 2, at most 5 stops; ring handles 16px on a 12px bar inset 8px; selected stop `outline-2 outline-solid outline-offset-1 outline-foreground`; dragging a stop more than 32px above or below the bar fades it to 40% and scales to 0.9 (150ms) and releases remove it; blending always `in oklch`; seed is a 90deg linear gradient from the color at 0% to a lighter shade at 100% (darker when OKLCH L > 0.75).
- **Hex** is lowercase `#rrggbb`, `#rrggbbaa` below full opacity. `oklch()` is written `oklch(L C H)` with L and C to 3 decimals and H to 1, ` / A` below full opacity.

## Rulings made while planning

1. **The stored position is HSVA, and OKLCH is derived from it.** The spec says the color lives as OKLCH with the position kept beside it; with the HSV area the user picked, the position alone determines the color, so storing both would mean keeping them in sync. `toOklch()` gives the `{ l, c, h, alpha }` that `onValueChange` reports. Cost if wrong: none for users; round-trip tests in Task 2 prove nothing drifts.
2. **Parts re-render from React context during a drag** instead of being driven by CSS variables. With about ten small parts, a render per frame costs well under a frame; Task 8 measures it, and only if a drag exceeds 8ms per frame do the area and slider thumbs move to CSS variables. Cost if wrong: a later refactor inside one file.
3. **Hue and Alpha each sit inside their own Base UI `Field.Root` (`className="contents"`).** Base UI Sliders register with the nearest Field, which would steal the Field's label from `ColorPickerInput`. The nested Field keeps the outer label on the Input, as the spec says. Disabled comes from the picker's context instead. Cost if wrong: none visible.
4. **`ColorPickerEyeDropper` adapts to where it sits:** inside `ColorPickerInput` it renders an `InputGroupButton` (`icon-xs`), elsewhere an outline `icon` Button. Cost if wrong: one more prop later.
5. **Stop ids are numbers assigned in order** (parse gives 0 to n-1, a new stop gets the highest id plus one), so the server and the browser build the same ids.

## Review Focus

1. **Controlled use mid-drag:** a parent that stores `onValueChange`'s value and passes it back must not make the thumb drift or the hue jump; a different `value` (including switching between a color and a gradient string) must apply and switch the tab. DOM tests in Task 4 and Task 6.
2. **Grays and black:** dragging to black and back keeps saturation; typing or picking a gray keeps the hue slider where it was; `#ffffff` and `#000000` swatches don't snap the hue to red. Tests in Tasks 2 and 4.
3. **Inside a Field:** the Field's label and description name only the text input; the Field's disabled state disables every part, the stops bar and add button included. DOM test in Task 5.
4. **Stop limits and removal:** at five stops the bar adds nothing and the add button is disabled; at two, Delete and dragging off do nothing; removing the selected stop selects its neighbor; crossed stops are written in position order. DOM tests in Task 6.
5. **Hand-written gradient values:** `to right`, `0.25turn`, positionless stops, `transparent` and named colors parse; repeating, layered, color-hinted, positioned radial and six-stop gradients are ignored with a development warning and leave the picker as it was. Tests in Task 3.

---

### Task 1: Plan, culori and the lib item

**Files:** Commit the spec and this plan. Modify `src/registry/registry.test.ts`, `registry.json` (new `color` item, `registry:lib`, file `src/registry/perception/lib/color.ts`, `dependencies: ["culori@4.0.2"]`, `devDependencies: ["@types/culori@4.0.1"]`). Create `src/registry/perception/lib/color.ts` with the culori setup only.

- [ ] **Step 1: Failing test:** in the pinning test, `culori: "culori@4.0.2"` joins the `pinned` map and `expect(pkg.dependencies.culori).toBe("4.0.2")`, `expect(pkg.devDependencies["@types/culori"]).toBe("4.0.1")`; a new test `"items that import culori list its types as a pinned dev dependency"` (every item whose files import `culori` has `devDependencies` equal to `["@types/culori@4.0.1"]`).
- [ ] **Step 2: Run** `pnpm test src/registry/registry.test.ts` - Expected: FAIL on the new item only once `color.ts` imports culori.
- [ ] **Step 3: Implement** the registry item and the mode registration.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `chore: Color Picker plan, culori, color lib item`.

### Task 2: Solid colors in `lib/color.ts`

**Files:** Modify `color.ts`; create `src/registry/perception/lib/color.test.ts`.

**Interfaces:**
- Produces: `type Format = "hex" | "rgb" | "hsl" | "oklch"`; `const FORMATS: readonly Format[]`; `type Hsva = { h: number; s: number; v: number; alpha: number }` (h 0 to 360, the rest 0 to 1); `type Oklch = { l: number; c: number; h: number; alpha: number }`; `parseColor(text: string, previous?: Hsva): Hsva | undefined`; `formatColor(color: Hsva, format: Format, options?: { alpha?: boolean }): string`; `toOklch(color: Hsva): Oklch`; `sameColor(a: Hsva, b: Hsva): boolean` (equal as 8-digit hex).

- [ ] **Step 1: Failing tests:** `"hex round-trips exactly through every format"` (`#3b82f6`, `#89b307`, `#000000`, `#ffffff`, `#3b82f680`: parse, format to each format, parse, format hex: same string); `"hex is lowercase, 8 digits only below full opacity"` (`#ABC` gives `#aabbcc`); `"oklch is written to 3, 3 and 1 places"` (`#89b307` gives `oklch(0.71 0.177 125.x)` with exactly those places); `"every CSS color syntax parses"` (named, `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()`, `color(display-p3 ...)`; junk gives `undefined`); `"a gray keeps the previous hue, black the previous saturation"` (Review Focus 2); `"colors outside sRGB lose chroma, not lightness or hue"` (`oklch(0.7 0.4 145)` formats as oklch with C near 0.22 and H 145); `"alpha false drops transparency"` (formats `#3b82f680` as `#3b82f6`, rgb without alpha).
- [ ] **Step 2: Run** `pnpm test src/registry/perception/lib/color` - Expected: FAIL.
- [ ] **Step 3: Implement.** Parse through `parse`, then `clampChroma(toOklch, "oklch")`, then to HSV; keep `previous.h` when s is below 0.0001 and `previous.s` when v is below 0.0001. Hex with `formatHex`/`formatHex8`, rgb and hsl with culori's formatters, oklch written by hand.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: color lib, solid colors`.

### Task 3: Gradients in `lib/color.ts`

**Interfaces:**
- Produces: `type GradientType = "linear" | "radial" | "conic"`; `type GradientStop = { id: number; color: Hsva; position: number }` (0 to 100); `type Gradient = { type: GradientType; angle: number; stops: GradientStop[] }`; `MIN_STOPS = 2`, `MAX_STOPS = 5`; `isGradient(text: string): boolean`; `formatGradient(g: Gradient, format: Format, options?: { alpha?: boolean }): string`; `parseGradient(text: string): Gradient | undefined`; `colorAt(g: Gradient, position: number): Hsva` (blended in OKLCH, shorter hue); `seedGradient(color: Hsva): Gradient`; `stopInWidestGap(g: Gradient): GradientStop`; `withStop(g, stop)`, `withoutStop(g, id)` (no-ops at the limits).

- [ ] **Step 1: Failing tests:** `"gradients are written in oklch with stops in position order"` (linear `90deg in oklch`, radial `circle in oklch`, conic `from 90deg in oklch`; crossed stops sorted; Review Focus 4); `"what the picker writes parses back to the same gradient"`; `"hand-written forms parse"` (`to right` is 90deg, `to top` 0deg, `0.25turn` 90deg, positionless stops spread evenly, `transparent`; Review Focus 5); `"gradients it can't hold are refused"` (`repeating-linear-gradient`, two layers, a color hint, `radial-gradient(at 10% 10%, ...)`, six stops: `undefined`; Review Focus 5); `"colorAt blends in oklch"` (the middle of black and white is OKLCH L 0.5); `"the seed is the color and a lighter shade, darker when light"`; `"a sixth stop and a removal below two are refused"`; `"a new stop goes in the middle of the widest gap with the color found there"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement.** A small tokenizer splits the arguments at top-level commas; each stop is `parseColor` plus an optional `%` position.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: color lib, gradients`.

### Task 4: Root, Area, Hue, Alpha, Preview

**Files:** Create `src/registry/perception/ui/color-picker.tsx`, `color-picker.test.tsx` (static), `color-picker.dom.test.tsx`.

**Interfaces:**
- Produces: `ColorPickerOwnProps { value?: string; defaultValue?: string (default "#000000"); onValueChange?: (value: string, details: ColorPickerDetails) => void; onValueCommit?: (value: string) => void; format?: Format; defaultFormat?: Format (default "hex"); onFormatChange?: (format: Format) => void; alpha?: boolean (default true); modes?: ColorPickerMode[] (default ["solid"]); disabled?: boolean; name?: string }`, with `type ColorPickerMode = "solid" | "gradient"` and `type ColorPickerDetails = { mode: "solid"; color: Oklch } | { mode: "gradient"; gradient: { type: GradientType; angle: number; stops: { color: Oklch; position: number }[] } }`. Parts: `ColorPicker`, `ColorPickerArea`, `ColorPickerHue` and `ColorPickerAlpha` (`orientation?: "horizontal" | "vertical"`), `ColorPickerPreview`. The context exposes the active color (the solid color, or the selected stop), `setActive(color, { commit?: boolean })`, mode, format, gradient, selected stop, disabled, alpha.
- Root defaults: `flex w-66 flex-col gap-3`; a hidden `<input type="hidden" name={name}>` with the value when `name` is set.

- [ ] **Step 1: Failing static tests:** `"the area and thumbs match the prototype sizes"`; `"sliders stop their thumbs inside the track"` (`thumbAlignment="edge"`); `"alpha sits on a checkerboard"`; `"touch targets reach 44px"`; `"no site-only tokens"`.
- [ ] **Step 2: Failing DOM tests:** `"the area is two labelled range inputs that the arrow keys move 1% and Shift 10%"`; `"dragging the area to black and back keeps the saturation"` (Review Focus 2); `"a controlled parent echoing the value doesn't move the thumb"` (a parent rounding the value to hex during ten pointer moves: the area's saturation input reads the pointer's value each time; Review Focus 1); `"a new value from the parent applies"`; `"onValueCommit fires once when a drag ends"`; `"alpha false renders no Alpha slider"`; `"disabled reaches the area and both sliders"`; `"name submits the value in the current format"`.
- [ ] **Step 3: Run** `pnpm test src/registry/perception/ui/color-picker` - Expected: FAIL.
- [ ] **Step 4: Implement.** The area: `hsl(h 100% 50%)` under `linear-gradient(to top, #000, transparent)` and `linear-gradient(to right, #fff, transparent)`, pointer capture, `touch-none`, two `sr-only` range inputs (Saturation, Brightness) that carry the focus ring onto the thumb. Echo-ignore: keep the last string reported; a `value` equal to it is skipped (spec "Controlled use"). Hue and Alpha per Ruling 3.
- [ ] **Step 5: Run** - Expected: PASS.
- [ ] **Step 6: Commit** `feat: Color Picker area and sliders`.

### Task 5: Input, Format, Channels, EyeDropper, Swatches, and Field

**Interfaces:**
- Produces: `ColorPickerInput` (`children` go in an inline-end `InputGroupAddon`), `ColorPickerFormat`, `ColorPickerChannels`, `ColorPickerEyeDropper` (Ruling 4), `ColorPickerSwatches` (`colors: string[]`, `grid-cols-6 gap-1.5`, the current one `aria-pressed` with a 2px foreground ring offset by 2px on `bg-popover`).

- [ ] **Step 1: Failing DOM tests:** `"the input applies on Enter and blur, marks junk invalid, and Escape puts back"`; `"a typed color in another syntax keeps the current format"`; `"the format select rewrites the value"`; `"channels follow the format, clamp, and hue wraps"` (hex shows R G B; Shift+ArrowUp steps 10; alpha field absent with `alpha={false}`); `"the eyedropper renders only where the browser has one, after mount"`; `"a swatch sets the color and is marked pressed"`; `"white and black swatches keep the hue"` (Review Focus 2); `"inside a Field the label names only the text input, and disabled reaches every part"` (Review Focus 3).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement** with the project's `InputGroup`, `Select` (trigger 92px, mono uppercase text-xs), `NumberField` (with `locale="en-US"`, as the slider/number-field locale rule requires) and `Button`.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Color Picker input, format, channels, eyedropper, swatches`.

### Task 6: Modes and the gradient editor

**Interfaces:**
- Produces: `ColorPickerModes` (the project's `Tabs`, full width, "Color" and "Gradient", nothing when `modes` has one entry), `ColorPickerGradient` (`dense?: boolean`; renders only on the Gradient tab: the stops bar with a ghost `icon-sm` add button, then the type select, angle field and stop position field, then a hairline under it). Dense: the angle field drops the `RotateCw` icon for a `deg` suffix and both number fields are 56px.

- [ ] **Step 1: Failing DOM tests:** `"one mode shows no tabs; two show them in order"`; `"a gradient value opens the Gradient tab, a color the Color tab"` (Review Focus 1); `"the first visit to Gradient seeds from the color; Color keeps the last solid color"`; `"the area edits the selected stop only"`; `"clicking the bar adds a stop with the color there and selects it"`; `"at five stops the bar adds nothing and the add button is disabled"`; `"at two stops Delete and dragging off do nothing"`; `"Delete removes the selected stop and selects its neighbor"`; `"dragging a stop 32px off the bar fades it and releasing removes it"`; `"each stop is a slider the arrows move 1% and Shift 10%"`; `"radial disables the angle field"`; `"onValueChange reports the gradient with its stops"` (Review Focus 4).
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement.** Handles are `button role="slider"` with `aria-valuetext` like "#89b307 at 40%" and `aria-label` "Stop 2 of 3"; the bar has `cursor-copy`, handles `cursor-grab`; the add button's tooltip reads "Up to 5 stops" when disabled.
- [ ] **Step 4: Run** - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Color Picker gradients`.

### Task 7: Examples, registry, Customize panel, docs page

**Files:** Examples in `src/registry/perception/examples/`: `color-picker-demo` (Studio: area, preview beside Hue and Alpha, format and input with eyedropper, a hairline, twelve swatches), `-popover` (a swatch Button opening it in a Popover), `-minimal` (area and hue), `-no-alpha`, `-formats` (`defaultFormat="oklch"` with Channels), `-swatches` (presets, plus a button adding the current color), `-form` (in a Field with label, description and `name`), `-controlled`, `-gradient` (`modes={["solid", "gradient"]}`), `-gradient-only`, `-compact` (square with vertical Hue and Alpha, preview and hex input, `ColorPickerGradient dense`, sized by the square's row with `w-0 min-w-full`). `registry.json` item `color-picker` (registryDependencies: utils, color, input-group, select, number-field, tabs, button, tooltip, popover only where used), `registry-index.tsx`, `src/components/docs/customize/color-picker.controls.tsx` (Format, Transparency, Swatches, Modes: Color, Gradient or Both; every control with `code` edits), `content/docs/components/color-picker.mdx`, `meta.json`, `requiredExamples` in `docs-setup.test.ts`.

- [ ] **Step 1: Failing tests:** the 11 examples in `requiredExamples`; the existing registry and docs tests pick up the rest.
- [ ] **Step 2: Run** `pnpm test src/app/docs-setup.test.ts src/registry` - Expected: FAIL.
- [ ] **Step 3: Implement** the examples, registry entries, panel and page (Installation, Usage, Composition, Examples, API reference with `PropsTable` on each `...OwnProps`, Accessibility).
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Color Picker docs`.

### Task 8: Polish pass and build

- [ ] **Step 1:** In the browser, on the Color Picker page, dark and light: every example, at 375px with no sideways scroll; drag, keyboard and typing on the demo; the gradient example's stops (add, move, drag off, five-stop limit); the popover's width doesn't change between tabs; the Customize panel and its Code tab; reduced motion; a drag's per-frame time (Ruling 2); a clean console.
- [ ] **Step 2:** `pnpm exec eslint src`, `pnpm build` - Expected: clean, the page prerendered.
- [ ] **Step 3:** Commit fixes as `fix: Color Picker polish pass`.
