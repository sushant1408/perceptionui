# Indicators: spinner variants, separator styles, circular progress, scroll fade

Status: **approved by the user on 2026-12-15.**

## Intent

The user asked for four additions to components that already exist:

1. "can we give more options for spinners", and, asked why: "More looks to pick".
2. "a dashed, dotted variants for separator".
3. "a circular progress variant".
4. "scroll-fade effects utilities and use the same in scroll area", after shadcn's `scroll-fade` utility (https://ui.shadcn.com/docs/utils/scroll-fade.md).

Each lands on the existing component as a prop, so nothing that uses them today changes.

## Goals and non-goals

- Goals: the seven spinner looks the user picked, as one `Spinner` with a `variant`; dashed and dotted separators; a circular progress ring; shadcn-compatible `scroll-fade` utilities in the `perceptionui` package, on by default in Scroll Area.
- Non-goals: the Depth spinner (rejected, below); new components; a progress ring with steps or segments.
- Anti-goals: anything that changes how an existing Spinner, Separator, Progress or Scroll Area looks without opting in, except Scroll Area's fade, which the user asked to see there.

## Approaches

**Where the CSS lives.** Six of the spinners and all of scroll-fade need real CSS (keyframes, `@property`, scroll timelines) that Tailwind classes can't express.

- A. In the `perceptionui/tailwind.css` package, beside the Morph. Picked: the user chose this shape for the Morph ("can't we just package the css into a file and import it"), it matches shadcn's `shadcn/tailwind.css`, and one import covers everything.
- B. Each component's registry item injects its own CSS into the user's stylesheet through the shadcn CLI's `css` field. Rejected: manual installs would mean copying CSS by hand, which is what the user moved away from with the Dialog.
- C. SVG SMIL animations inside each spinner. Rejected: they ignore `prefers-reduced-motion`.

Cost of A: Spinner and Scroll Area now depend on the `perceptionui` package, so the package goes to 0.2.0. It has not been published yet, so 0.2.0 becomes its first published version.

## Decided

### Spinner (prototype round, 2026-12-15)

`variant`: `ring` (default) | `arc` | `ticks` | `dots` | `bars` | `pulse` | `grid`. Each is an SVG in `currentColor` with `role="status"` and `aria-label="Loading"`, 16px by default and sized with `size-*`.

| Variant | Motion | Duration |
| --- | --- | --- |
| ring | Lucide `LoaderCircle`, turning | 800ms linear |
| arc | a 18% opacity track; an arc turning while its length goes 1% to 60% and back | 1400ms turn linear, length ease-in-out |
| ticks | eight spokes, each fading 100% to 15%, 100ms apart | 800ms linear |
| dots | three dots rising 3.5px and brightening (35% to 100%), 140ms apart | 900ms ease-in-out |
| bars | three bars growing from 35% to full height, 120ms apart | 900ms ease-in-out |
| pulse | a solid dot sending out two rings that grow 2.6x and fade, 600ms apart | 1200ms `cubic-bezier(0.23, 1, 0.32, 1)` |
| grid | 3x3 squares fading 20% to 100% in a diagonal wave, 110ms apart | 1100ms ease-in-out |

Ring, Arc and Ticks draw a 2px line. With reduced motion nothing turns or travels: Ring, Arc, Bars and Pulse stand still (Arc shows a 30% arc), and Ticks, Dots and Grid keep only their fade at half speed, so they still read as loading.

Rejected: **Depth** (the logo's layers tumbling), which the user left out; too detailed below 16px, and a loader built from the logo competes with the logo itself.

### Separator

`variant`: `solid` (default) | `dashed` | `dotted`, both orientations, still 1px. Drawn with a repeating gradient in the border color rather than `border-style`, so dash and gap lengths are the same in every browser: dashed is 4px on, 3px off; dotted is 1px on, 3px off.

### Circular progress

`variant="circular"` on `Progress`, a ring 40px across by default (`size-*` resizes it), a 3px track in `muted` and the value in `primary`, with rounded ends. Children render centred in the ring, so `<ProgressValue />` reads as "66%" in the middle; a label goes in `aria-label` or a visually hidden `ProgressLabel`. The value animates over 500ms ease-out, like the bar. With `value={null}` a quarter arc turns (1000ms linear); with reduced motion it stands still. The bar stays the default.

### Scroll fade

Utilities in `perceptionui/tailwind.css`, named as shadcn's so code moves between the two: `scroll-fade` and `scroll-fade-y`, `scroll-fade-x`, single edges `scroll-fade-t|b|l|r|s|e`, sizes `scroll-fade-<number>` and `scroll-fade-[<value>]` (default 3rem), and `scroll-fade-none`.

- A `mask-image` gradient dissolves the content itself, so it works on any background.
- Scroll-driven: at rest only the far edge fades; mid-scroll both do; at the end the far edge sharpens. Content that fits shows no fade.
- Browsers without scroll-driven animations (Firefox today) show no fade at all, never a fixed one that would hide content.
- `s` and `e` follow the reading direction.

Scroll Area gets `fade`: `"vertical"` (default) | `"horizontal"` | `"none"`, applied to its viewport. Its keyboard focus ring moves from the viewport to the root, so the fade can't dissolve the ring at the edges.

## Calls I made

1. Ring stays the default spinner, so every existing spinner looks the same.
2. The CSS goes in the `perceptionui` package (approach A), making Spinner and Scroll Area depend on it.
3. Separator dashes and dots are fixed lengths, not props.
4. Circular progress puts children in the centre of the ring.
5. Scroll fade is off in browsers that can't track the scroll, rather than a fixed fade.
6. Scroll Area fades vertically by default; the horizontal artwork example sets `fade="horizontal"`.

## Left to the builder

Exact class strings, the `@property` registrations for the fade sizes, test names, and each docs page's examples (Spinner gets one example per variant plus sizes and colours; Separator, Progress and Scroll Area each get one new example per addition).
