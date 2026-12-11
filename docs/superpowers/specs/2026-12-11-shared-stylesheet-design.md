# Shared stylesheet: the `perceptionui` package and the Morph utility

Status: **approved by the user on 2026-12-11**, license MIT. Approach chosen the same day ("Yes, restructure").
Builds on: `2026-12-11-dialog-design.md` (approved) and `2026-12-10-component-docs-design.md` (approved).

## Intent

Today the Dialog ships a 212-line `dialog.css` next to `dialog.tsx`. The install command copies it into the
user's project as a second file, and the component imports it. Nobody else's components carry a stylesheet,
and it can't be tweaked with Tailwind classes the way the rest of a shadcn-style component can.

The user pointed at how shadcn solves this (`ui.shadcn.com/docs/utils/scroll-fade`): shared CSS lives in the
`shadcn` npm package as `shadcn/tailwind.css`, imported once in the project's global CSS, and components
contain only Tailwind classes. PerceptionUI does the same: a `perceptionui` npm package with
`perceptionui/tailwind.css`, holding what Tailwind classes can't express readably. Today that's the Morph.

Why it matters beyond the Dialog: the Morph is a behaviour ("grow out of whatever opened me"), not a Dialog
detail, and the form controls batch brings more things that open from a trigger (Select, Combobox,
Dropdown menu). A shared utility gives them one tested implementation and lets a motion fix reach every
install through `npm update`.

## Goals

1. A `perceptionui` package whose only public file is `tailwind.css` (Tailwind v4 `@utility` rules).
2. The Morph as utilities in that file, driven by CSS variables the component sets.
3. `dialog.tsx` styled entirely with Tailwind classes plus those utilities. `dialog.css` is deleted.
4. The site imports `perceptionui/tailwind.css` exactly as a user would, so the docs dogfood the install.
5. A new docs section, **Utilities**, with a **Morph** page in the format of shadcn's scroll-fade page:
   description, live demo, installation, a class table, a variables table, usage notes.
6. Installing the Dialog (CLI or manual) adds the `perceptionui` dependency and the `@import` line.

## Non-goals

- Publishing automation (CI, changesets). The user publishes by hand for now.
- JavaScript in the package. Measuring the trigger stays in the component, where it can be copied and edited.
- Morph support in other components. The utility is shaped to allow it; using it is the form controls work.
- Value utilities like `morph-duration-500`. The variables are enough until a component needs more.

## Anti-goals (a failure even if it works)

- **Any change to the Dialog's motion or look.** The user tuned these values: enter 380ms, exit 380ms,
  `cubic-bezier(0.32, 0.72, 0, 1)`, dim 0.6, blur 4px, radius 16px. Before and after must match frame for frame.
- Utilities that only work on perceptionui.dev (relying on site tokens the package doesn't declare).
- Losing what the review fix just bought: `className` on `DialogContent` must keep winning, and the
  close button's hover must keep easing.

## Approaches considered

| | Approach | Trade-off | Outcome |
|---|---|---|---|
| A | `perceptionui` npm package with `tailwind.css`, imported once | Shared, updatable, matches shadcn. Costs publishing and versioning a package. | **Chosen** |
| B | Registry `css` field, merged into the user's global CSS by the CLI | Nothing to publish, but it is literally copied into their CSS, and manual installers paste it by hand. | Rejected |
| C | Tailwind classes only, no CSS anywhere | Purest copy-paste, but the Morph becomes unreadable arbitrary-value classes. | Rejected |

## Decided

### The package

- Lives in this repo at `packages/perceptionui/`. The repo becomes a pnpm workspace (`pnpm-workspace.yaml`
  listing `packages/*`), and the site depends on it as `"perceptionui": "workspace:*"`.
- `package.json`: name `perceptionui`, version `0.1.0`, `exports: { "./tailwind.css": "./tailwind.css" }`,
  `files: ["tailwind.css", "README.md", "LICENSE"]`, `peerDependencies: { "tailwindcss": ">=4.1" }`, a `repository`
  field, and `license: "MIT"` with an MIT `LICENSE` file (decided by the user).
- The name `perceptionui` was free on npm on 2026-12-11, and so were the punctuation variants npm's
  similar-name rule would refuse it over (`perception-ui`, `perception.ui`, `perception_ui`, `perceptionUI`).
  Fallback if `npm publish` still refuses it (my call): the scoped name `@perceptionui/tailwind`, which needs a
  free npm org of the same name; every place the name appears changes with it.
- The site's own root `package.json` is also named `perceptionui` today. It becomes `perceptionui-site`
  (private) so the workspace has one package per name.
- `pnpm-workspace.yaml` already exists; it gains `packages: ["packages/*"]`.
- `vitest.config.mts` includes `packages/**` tests so the package's tests run with the suite.

### The Morph utilities

Three utilities, one per layer of a morphing popup, plus the variables the component sets. Names follow the
element's role, not the Dialog:

| Class | Goes on | Does |
|---|---|---|
| `morph` | the popup (the element Base UI gives `data-starting-style` / `data-ending-style`) | translate from `--morph-x/-y` to rest; the centre fallback (scale 0.96 + fade) when `data-morph="none"`; transitions and reduced motion |
| `morph-surface` | the clipped layer inside it | `clip-path` from the trigger's size and radius to the popup's; a `::before` layer in `--morph-from` that fades as it opens |
| `morph-content` | content and the separate shadow layer | the delayed fade in, the early fade out |

Variables, all set by the component on the popup:

| Variable | Meaning |
|---|---|
| `--morph-x`, `--morph-y` | offset from the popup's resting centre to the trigger's centre |
| `--morph-w`, `--morph-h` | the trigger's size |
| `--morph-radius` | the trigger's corner radius |
| `--morph-from` | the trigger's background color |
| `--morph-duration-enter`, `--morph-duration-exit`, `--morph-ease` | defaults 380ms, 380ms, `cubic-bezier(0.32, 0.72, 0, 1)` |
| `--morph-surface-radius` | the popup's own radius, for the clip's end shape; default 16px |

The state attributes are Base UI's (`data-starting-style`, `data-ending-style`) plus `data-morph="trigger" | "none"`,
which the component sets. Reduced motion is built into the utilities: a 150ms fade, no movement, no clip.
The content timings keep their proportions of the exit (content out over 0.4 x exit, color back over 0.5 x exit).

Because the offsets are relative to the popup's own resting centre, the same utilities fit an anchored
popover later; only the measuring code differs.

### The Dialog

- `dialog.tsx` carries everything else as Tailwind classes: backdrop (black 60%, 4px blur, fade), popup
  position, sizes (`sm` 24rem, `default` 28rem, `lg` 36rem), radius, light shadow / dark ring, padding,
  nested step-back (`data-nested-dialog-open`), stacked footer on phones.
- `measureOrigin` writes the `--morph-*` variables instead of `--dialog-*`.
- `dialog.css` and its import are deleted. The test that asserted its contents moves to the package's tests.
  Tests and docs that name `dialog.css` or `--dialog-*` change with it: `dialog.test.tsx`, `registry.test.ts`,
  `docs.test.tsx`, and the Manual tab in `content/docs/components/dialog.mdx`.

### Install

- Registry item `dialog`: drops the `dialog.css` file, adds `perceptionui` to `dependencies`, and asks the CLI
  to add `@import "perceptionui/tailwind.css";` to the user's global CSS. **To verify during the build:** run
  `shadcn add` from the built registry into a scratch project and confirm the import line lands. If the CLI
  can't add an import, the Installation section shows the line as a manual step for CLI users too.
- Manual tab: `npm install @base-ui/react@1.9.0 lucide-react perceptionui`, then the `@import` line, then
  the `dialog.tsx` source (one file).
- The site's `globals.css` imports `perceptionui/tailwind.css` right after `tailwindcss`.

### Docs

- `content/docs/meta.json` gains a `utilities` section after `components`: "Utilities" with one page, `morph`.
- The Morph page: title and one-line description; a live demo (the Dialog demo, since it's the one user of
  the Morph); Installation (`npm install perceptionui` + the `@import`); a class table and a variables table
  as above; usage notes (put `morph` on the popup, set the variables from the trigger's rect, reduced motion
  is automatic, `data-morph="none"` gives the centre fallback).
- The Installation page gets the package step, since every component will need it.

### Minors from the last review that this resolves

- Reduced motion left the backdrop fading for 380ms: the backdrop becomes classes with its own
  `motion-reduce:` duration.
- Importing a stylesheet from the component broke Next Pages Router installs: the import is gone.
- A zero-size trigger grew from a point, and classic scrollbars put the first frame about 8px off: both live in
  the measuring code this work rewrites, so `morphOrigin` returns no origin for a 0x0 rect and measures
  against `clientWidth`/`clientHeight`.

Still deferred: a cancelled open leaving a stale trigger, and `copy-markdown`'s `$` handling.

## Publishing (the user's step)

Until `perceptionui@0.1.0` is on npm, installs in other projects fail at the dependency step. The site itself
builds from the workspace copy. Order: build and verify here, the user runs `npm publish` from
`packages/perceptionui` with their npm account, then the branch is merged and deployed.

## Left to the builder

- Exact selector shapes inside `@utility` (nesting `&` with ancestor state selectors), as long as specificity
  lets `className` utilities win and reduced motion beats the Morph states.
- How to test the utilities: compiling `tailwind.css` through Tailwind's compiler in Vitest and asserting the
  generated rules is preferred to string-matching the source.
- README contents for the package (what it is, the two install lines, a link to the docs).

## Open questions

None. The license is MIT (decided by the user on 2026-12-11).
