# Components, layer 3: content, inputs, motion and commands

Status: **approved by the user on 2026-12-15.** A builder read it; its questions are settled below as my calls.

## Intent

Layers 1 and 2 gave PerceptionUI its form controls and the components pages are made of. This layer finishes the set. The user's brief: "remaining components: pagination, aspect ratio, date picker, menubar, resizable, carousel, code block, editable (used for inline renaming of some text), highlight (used to highlight substring of a text), image, marquee (create continuous scrolling display of logos, images or text horizontally or vertically), rating (used to show reviews and ratings in a visual format), toast, tree view (used to display hierarchical data structures in an expandable tree format) and command. I also want an example of password input with show/hide icon button (configurable)".

The bar is the same as every earlier layer: each component looks like it belongs beside the form controls, works by touch, keyboard and screen reader, respects reduced motion, and has a docs page with every example live.

## Goals

1. Fifteen components plus **Password Input** and **Calendar** (Date Picker is built from it), in four batches, each with its docs page.
2. Where shadcn's Base UI edition has a page (Pagination, Aspect Ratio, Calendar, Date Picker, Menubar, Resizable, Carousel, Toast, Command), the docs page shows every example on it, minus the exceptions listed per component.
3. Where shadcn has no page (Code Block, Editable, Highlight, Image, Marquee, Rating, Tree View, Password Input), the example list below is the contract.
4. One look: the Hairline values already decided (8px radius, 32px controls, 44px on touch, 1px translucent borders, Bloom focus ring, the shared popup surface, Glide for expand and collapse). Nothing re-decided per component except in the three prototype rounds.
5. A prototype round, chosen by the user, where the look or feel is genuinely open: Marquee and Carousel motion (Batch 3), Tree View lines and indentation (Batch 3), Toast stacking and entrance (Batch 4).

## Non-goals

- RTL examples, as in earlier layers. This also drops Calendar's Persian, Hijri and Jalali example, which exists for right-to-left calendars.
- The Date Picker's Natural Language example. It needs `chrono-node`, a fifth library, for one example.
- Drag and drop in Tree View.
- Sonner. Shadcn's Base UI edition now builds Toast on Base UI's Toast, and so do we.
- Rewriting earlier examples to use the new components (for example, the Drawer demo confirming with a toast). That is a follow-up once Toast exists.

## Anti-goals (failure even if it works)

- A component that looks like it came from a different library than the ones beside it, including the wrapped libraries: a calendar or carousel that still looks like its library's default.
- Moving content with no way to stop it: a marquee or autoplaying carousel that doesn't pause on hover and focus and doesn't stop with reduced motion.
- A date example that renders one month or "today" on the server and jumps to another in the browser.
- A rename that loses the edit on blur without saying so, or saves an empty name.
- A password shown in plain text after the form submits, or a show/hide button that moves focus out of the field.

## Approaches

How each component is built follows the existing system: one registry file per component under `src/registry/perception/ui/`, Tailwind on shadcn token names, shadcn part names where shadcn has the component, one docs page each with preview, Code tab, Customize panel where there are options, install tabs and API tables.

The open choice was what to build the four hardest pieces on. The user picked:

- **Use the libraries shadcn uses (chosen).** `react-day-picker` for Calendar, `react-resizable-panels` for Resizable, Embla for Carousel, Shiki for Code Block. Each handles a hard part that is already proven by many users: calendar keyboard navigation and locales, resize keyboard support and saved sizes, touch swiping with momentum, grammar-accurate highlighting. The cost is four dependencies, and their markup limits styling in a few places, mostly the calendar.
- **Build all four on Base UI.** Full control and no new dependencies, but a calendar, a resize handle and touch carousel physics are each a project of their own, and would be less proven.

The password toggle, the user picked:

- **Its own `PasswordInput` component (chosen)**, installed and configured by props, with a Customize panel.
- An example on the Input Group page, copied rather than installed.

Decided by me, marked as my calls:

- **Command is built on Base UI's Autocomplete, not `cmdk`.** Base UI documents a command palette on Autocomplete, and the Autocomplete component already exists in this registry, so Command shares its filtering, keyboard and popup look. Shadcn uses `cmdk`. If wrong: Command differs from shadcn's internally, though its part names and examples match.
- **Toast is built on Base UI's Toast**, as shadcn's Base UI edition does.
- **No `date-fns`.** Dates are formatted with `Intl.DateTimeFormat`, pinned to `en-US`, like every formatted number on the site. If wrong: an example wanting date arithmetic writes it by hand.
- **Marquee's keyframes go in the `perceptionui` package**, beside the spinner keyframes and `scroll-fade`, as version 0.4.0 (0.3.0 carries the Skeleton animations). Marquee then depends on the package, like Spinner and Scroll Area, and `MarqueeFade` reuses the package's fade masks. The user publishes 0.4.0 (which also covers 0.3.0 if that hasn't gone out yet). Toast's motion goes in the package too only if the prototype round picks something Tailwind's own transitions can't express. If wrong: installed Marquees wait on a publish.

### Library versions

Pinned exactly in each registry item, as Base UI is:

| Library | Version | Used by |
| --- | --- | --- |
| `react-day-picker` | 10.0.3 | Calendar (and Date Picker through it) |
| `react-resizable-panels` | 4.27.3 | Resizable |
| `embla-carousel-react` | 8.6.0 | Carousel |
| `embla-carousel-autoplay` | 8.6.0 | Carousel's Plugins example only |
| `shiki` | 4.6.1 | Code Block (the same version the docs already run) |

Shadcn's Calendar page targets `react-day-picker` 9; version 10 is current. The builder checks the version 10 API (class names, `components`, caption layout) against shadcn's wrapper before porting it. Resizable uses the version 4 names (`Group`, `Panel`, `Separator`, `orientation`).

## The batches

### Batch 1: display (no prototype round)

Aspect Ratio, Image, Highlight, Rating, Pagination, Code Block.

### Batch 2: inputs (no prototype round)

Password Input, Editable, Calendar, Date Picker.

### Batch 3: layout and motion (two prototype rounds)

Resizable, Marquee, Carousel, Tree View. Round 1: how Marquee and Carousel move (speed, edge fades, autoplay and its pause). Round 2: Tree View's look (guide lines or none, indentation, how the selected row reads).

### Batch 4: commands and feedback (one prototype round)

Menubar, Command, Toast. Round: how toasts enter, stack and leave.

Batches 1 and 2 follow the approved look and need no round; the user reviews them on their docs pages.

## Components

Parts listed are the exports. Every part takes `className` and spreads the rest of its props onto its element.

### Aspect Ratio

- Parts: `AspectRatio`, a `div` with CSS `aspect-ratio` from `ratio` (a number, required).
- Examples (shadcn): Demo (16 / 9 image), Square, Portrait.
- Customize: ratio (16 / 9, 4 / 3, 1, 3 / 4).

### Image

My design, since the brief names it without describing it. An `<img>` that never shifts the layout and never shows a broken-image icon.

- Parts: `Image`. Props: `src`, `alt` (required), `width` and `height` or `ratio` (so the box is sized before the image arrives), `fit` (`cover` | `contain`, default `cover`), `fallback` (node shown when the image fails, default a muted box with Lucide `ImageOff`), `render` (to swap in `next/image` or another image component).
- While loading it shows the Skeleton surface; when loaded it fades in over 150ms (none with reduced motion). The 1px image outline from the surfaces rule: black at 10% in light, white at 10% in dark, drawn inside the edge.
- Examples: Demo, With aspect ratio, Fallback (a broken URL), Caption (inside `figure`), Next.js (`render` with `next/image`, as code only, since examples must not depend on Next.js; see below).
- Customize: fit, rounded (none, default, full).

The Next.js example is the one place a registry example names Next.js. It is shown as a code block on the page, not as a registry example, so the no-Next.js rule for examples holds.

### Highlight

- Parts: `Highlight`. Props: `text` (string), `query` (string or string array), `caseSensitive` (default false), `ignoreAccents` (default true, so "cafe" matches "Café"), `className` for the marks.
- Matches render as `<mark>` with an Acid tint background and foreground text colour, readable in both themes (checked in a test). Overlapping and adjacent matches merge. Regex characters in the query are treated literally. An empty query renders the text unchanged.
- Examples: Demo (a sentence with a word marked), Search results (a list filtered live by an input, each title highlighted), Multiple terms, Custom style.

### Rating

- Parts: `Rating`. Two modes:
  - Read-only (`readOnly`): `role="img"` with `aria-label` "4.3 out of 5 stars", partial stars filled to the exact fraction.
  - Input (default): built on Base UI's RadioGroup, one radio per step, so it works inside Field and Form, arrows change the value, and the value is announced. `precision` 1 or 0.5. Clicking the current value again clears it unless `required`.
- Props: `value`, `defaultValue`, `onValueChange`, `max` (default 5), `precision`, `readOnly`, `disabled`, `size` (`sm` | `default` | `lg`), `icon` (default Lucide `Star`), `getLabel(value)` for screen readers.
- Look: filled stars in Acid, empty ones in `muted-foreground` at 30%. Hover previews the value with a 100ms colour change.
- Touch: each star is one 44px target. With `precision` 0.5, where the pointer lands on the star picks the half (left half for x.5), and dragging across the stars adjusts the value; the radios stay one per step for keyboard and screen readers but are not separate touch targets.
- Examples: Demo, Read-only with review count ("4.3 (1,284 reviews)", locale pinned), Half stars, Sizes, Custom icon (Heart), In a form (Field with label, required), Review summary (5 to 1 star rows with Progress bars).
- Customize: size, precision, read-only, disabled.

### Pagination

- Parts (shadcn): `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink` (`isActive`, `size`), `PaginationPrevious`, `PaginationNext` (`text`, default "Previous" and "Next"), `PaginationEllipsis`.
- Links are `<a>`; `render` swaps in a router link. The current page has `aria-current="page"`. Icons are Lucide chevrons; the ellipsis is Lucide `Ellipsis` with a screen-reader "More pages".
- Examples (shadcn): Demo, Simple, Icons only. Shadcn's "Next.js" section becomes a short Usage note on `render`.
- No Customize panel.

### Code Block

The registry's own highlighted code component, for users' sites (separate from the docs' build-time highlighting).

- Parts: `CodeBlock` (`code`, `lang`, `filename`, `lineNumbers`, `highlightLines` like `[2, "4-6"]`, `wrap`, `copy` default true), `CodeBlockTabs` for several files or package managers.
- Highlighting: Shiki with the JavaScript regex engine and a fine-grained bundle (only the languages passed), loaded in the browser. Until it loads, the code shows unhighlighted in the same lines, so nothing shifts. Dual themes (`github-light`, `github-dark`) switched by the `.dark` class, matching the docs.
- Copy button: Lucide `Copy`, swapping to `Check` for 1.5s, with "Copied" announced.
- Examples: Demo, Filename, Line numbers, Highlighted lines, Tabs (three files), Word wrap.
- Customize: line numbers, wrap, filename on or off.

### Password Input

- Parts: `PasswordInput`, built from Input Group. Props: `toggle` (default true), `visible`, `defaultVisible`, `onVisibleChange`, `showLabel` and `hideLabel` (default "Show password" and "Hide password"), plus every Input prop.
- The button: Lucide `Eye` / `EyeOff`, an `InputGroupButton` with `aria-pressed`, `aria-controls` the input, label from the props. Pressing it keeps focus and the cursor position in the field, never submits the form, and works with Space and Enter.
- When its form submits, the field switches back to hidden, so the browser never stores the password as visible text.
- `autoComplete` defaults to `current-password`.
- Examples: Demo, Field (label, description, error), Without toggle, New password (`autoComplete="new-password"` with a live requirements list), Controlled (one "Show passwords" checkbox revealing both new and confirm fields), Sign-in form.
- Customize: toggle, disabled, invalid.

### Editable

Inline renaming. Text that turns into a field, then back.

- Parts: `Editable` (root, holds state), `EditablePreview` (the text, a button-like element when activatable), `EditableInput` (or `EditableTextarea` for multi-line), `EditableTrigger` (optional pencil button), `EditableSubmit` and `EditableCancel` (optional).
- Props: `value`, `defaultValue`, `onValueChange`, `onSubmit`, `onCancel`, `placeholder`, `activationMode` (`click` default, `dblclick`, `focus`, `none`), `submitMode` (`both` default, `enter`, `blur`), `selectOnFocus` (default true), `required`, `maxLength`, `disabled`, `readOnly`.
- Keys: Enter or F2 starts editing from the preview; Enter submits (Cmd/Ctrl+Enter in the textarea); Escape cancels and restores the old value; Tab submits when `submitMode` includes blur.
- With `submitMode="enter"`, leaving the field keeps the edit and the field open; nothing is lost or saved until Enter or Escape.
- An empty value when `required` doesn't save: the field shows the error and stays open. Focus returns to the preview after submit or cancel.
- The field takes the preview's exact width, font and line height, so starting to edit doesn't move anything.
- Examples: Demo (project title), With buttons (trigger, submit, cancel), Double-click (rows in a list), Multi-line (description, textarea), Validation (required, 40 characters max), Heading (large text).
- Customize: activation mode, submit mode, disabled.

### Calendar

- Parts: `Calendar` (wraps `DayPicker`), `CalendarDayButton`.
- Look: days are 32px squares (44px on touch), selected day in Acid, today marked with a ring, range middle in an Acid tint, outside days muted. Month and year dropdowns (`captionLayout="dropdown"`) use our Select. Navigation buttons are icon Buttons with Lucide chevrons.
- Dates: `today` is set only after mount, so the server and browser agree; until then no day is marked as today. Examples pin a fixed `defaultMonth` (June 2026) and fixed selections. Every caption and label is formatted with locale `en-US`.
- Examples (shadcn): Demo, Selected date with time zone, Basic, Range, Month and year selector, Presets, Date and time, Booked dates, Custom cell size, Week numbers. (Persian is dropped with RTL.)
- Customize: mode (single, range), caption (label, dropdown), months (1, 2), week numbers.

### Date Picker

No root component, as in shadcn: a Popover with a Calendar inside, documented as a pattern with examples.

- Examples (shadcn): Demo, Basic, Range, Date of birth, Input (type a date or pick one), Time picker. (Natural Language dropped, see Non-goals.)
- The trigger shows the formatted date or a placeholder, with Lucide `CalendarIcon`. Picking a single date closes the popover and returns focus to the trigger.

### Resizable

- Parts (shadcn): `ResizablePanelGroup` (`orientation`), `ResizablePanel` (`defaultSize`, `minSize`, `maxSize`, `collapsible`), `ResizableHandle` (`withHandle`).
- The handle: a 1px border line with a 44px invisible hit area on touch (16px with a mouse), Bloom focus, arrow keys resize, `withHandle` adds a small grip (Lucide `GripVertical` / `GripHorizontal`). Cursor is `col-resize` / `row-resize`.
- Examples (shadcn): Demo, Vertical, Handle. No saved-layout example: without a server-read cookie it would jump on every reload. Usage explains how to save sizes and that the server should read them to avoid the jump.
- Customize: orientation, with handle.

### Marquee

- Parts: `Marquee` (root), `MarqueeContent`, `MarqueeItem`, `MarqueeFade` (edge fades).
- Props: `direction` (`left` default, `right`, `up`, `down`), `speed` in pixels per second (default 40, so long and short content move at the same pace), `gap`, `pauseOnHover` (default true), `repeat` (copies, default enough to fill the width twice).
- Built with a CSS animation on `transform`, the copies `aria-hidden` and `inert`, so screen readers and Tab reach each item once.
- Stopping: it pauses on hover and while anything inside has focus. With reduced motion it doesn't move at all; it becomes a row (or column) that scrolls by hand. Any marquee that runs longer than five seconds offers a visible pause button (`MarqueePause`), as WCAG 2.2.2 asks; examples include it.
- Examples: Logos (a row of grayscale logos with edge fades), Testimonials (cards, two rows in opposite directions), Vertical, Text ticker, Images.
- Customize: direction, speed, pause on hover, fades.

### Carousel

- Parts (shadcn): `Carousel` (`opts`, `orientation`, `setApi`, `plugins`), `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`. Added: `CarouselDots` (one button per slide, "Go to slide 3 of 5", current one `aria-current`).
- `role="region"` with `aria-roledescription="carousel"`; slides `role="group"` with "3 of 5". Left and right arrows move when the carousel has focus. Previous and Next disable at the ends unless `loop`.
- Autoplay (Plugins example) pauses on hover, on focus and with reduced motion, and has a visible pause button.
- Examples (shadcn): Demo, Sizes, Spacing, Orientation, API (slide counter), Plugins (autoplay). Added: Dots.
- Customize: orientation, loop, align.

### Tree View

No Base UI primitive; built on the WAI-ARIA tree pattern.

- Parts: `Tree` (root: `selectionMode` `none` | `single` | `multiple`, `value`, `defaultValue`, `onValueChange`, `expanded`, `defaultExpanded`, `onExpandedChange`), `TreeItem` (`value`, `label`, `icon`, `disabled`, nested `TreeItem` children make it a branch), plus `TreeItemCheckbox` for multiple selection.
- Selection: in `single` mode, clicking a row selects it and opens or closes it if it's a branch (the chevron alone only opens or closes). In `multiple` mode every row gets a checkbox (`TreeItemCheckbox` is rendered by `TreeItem`, not added by hand); checking a branch checks all its descendants, a branch with some descendants checked shows mixed, and `value` holds every checked item, branches included.
- A branch whose children aren't loaded yet sets `branch` on its `TreeItem`; opening it fires `onExpandedChange`, where the example loads the children.
- Keys: Up and Down move, Right opens a branch or moves into it, Left closes it or moves to its parent, Home and End, typing jumps to a matching label, Enter and Space select, `*` opens all siblings. One item is in the tab order at a time.
- Branches open and close with Glide. Selection, focus and hover each read differently (decided in the prototype round).
- Examples: Demo (a file tree with Lucide `Folder`, `FolderOpen` and file icons), Single selection, Multiple selection (checkboxes, a parent shows mixed when some children are checked), Controlled expansion (Expand all, Collapse all buttons), Lazy loading (a branch loads its children with a spinner), Disabled items.
- Customize: selection mode, lines (from the prototype round).

### Menubar

- Parts (shadcn, on Base UI's Menubar and Menu): `Menubar`, `MenubarMenu`, `MenubarTrigger`, `MenubarContent`, `MenubarItem` (`inset`, `variant="destructive"`), `MenubarCheckboxItem`, `MenubarRadioGroup`, `MenubarRadioItem`, `MenubarLabel`, `MenubarSeparator`, `MenubarShortcut`, `MenubarGroup`, `MenubarSub`, `MenubarSubTrigger`, `MenubarSubContent`.
- Popups use the shared popup surface and item style, the same as Dropdown Menu and Context Menu (the shared popup test covers it). Shortcuts render with Kbd.
- Examples (shadcn): Demo, Checkbox, Radio, Submenu, With icons.

### Command

- Parts (shadcn names): `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup` (`heading`), `CommandItem`, `CommandSeparator`, `CommandShortcut`, `CommandDialog`.
- Built on Base UI's Autocomplete with the list always open (inline), inside our Dialog for `CommandDialog`. Items filter as you type; Up, Down, Enter, Escape; groups hide when they have no matches.
- `CommandDialog` opens with Cmd+K (Ctrl+K off Apple platforms) in the examples that say so, and shows the right key per platform.
- Examples (shadcn): Demo, Basic, Shortcuts, Groups, Scrollable. Added: Dialog (Cmd+K).

### Toast

- Parts (shadcn's Base UI edition): `Toaster` (mount once, holds the viewport), `toast` (`toast.add({ title, description, type, priority, actionProps, timeout })`, `toast.close(id)`, `toast.promise(promise, { loading, success, error })`), and `useToast` for the manager.
- Types: success, info, warning, error, loading, each with its Lucide icon and announced politely (errors assertively).
- Timing: 4 seconds, 6 with an action, paused on hover, on focus and while the tab is hidden. Swipe to dismiss on touch. Close button labelled "Dismiss".
- Entrance, stacking and exit: decided in the Batch 4 prototype round.
- The docs mount one `Toaster` in the docs layout.
- Examples (shadcn): Demo (with Undo), Types, Promise. Added from Base UI's docs: Action, Custom position, Varying heights, Deduplicated.
- Position belongs to the `Toaster` (`position` prop, default bottom right). `createToastManager()` makes a separate manager; a `Toaster` given `toastManager` shows only its toasts. The Custom position example uses its own manager and Toaster, so the docs' shared one is untouched.

## Global constraints

- `@base-ui/react@1.9.0` and the libraries above, each pinned exactly in its registry item and listed only where imported.
- Plain punctuation everywhere: no em dash, en dash or ellipsis character; hyphen and three dots. Lucide icons, never text characters standing in for icons.
- Formatted numbers and dates pin `en-US`.
- Every animation has a reduced-motion path. Motion only on `transform` and `opacity`, except Glide's height.
- Touch targets 44px; hover styles only on hover-capable pointers.
- Registry examples never import from `next/*`.
- Each Customize control declares how it is written into the Code tab (the `code` field), so the Code tab shows the choice.

## Review focus

The cases most likely to bite someone using these, and where they're checked:

1. A visitor in another month or time zone than the build: Calendar shows the pinned month and marks today only after mount, with no hydration warning (Calendar task, DOM test plus browser check).
2. Moving content and reduced motion: Marquee and autoplay Carousel are still with reduced motion and pause on hover and focus (Batch 3, tests that read the computed animation state).
3. Renaming to empty or pressing Escape mid-edit: Editable restores the old value or holds the field open with an error (Editable DOM tests).
4. Tree View keyboard on a deep, partly collapsed tree with disabled items: focus never lands on a hidden or disabled item (Tree View DOM tests).
5. A highlight query with regex characters or accents ("c++", "cafe"): matched literally and accent-insensitively (Highlight unit tests).

## Left to the builder

- Exact class strings, within the Hairline values.
- How Code Block lazy-loads Shiki, within "only the languages passed, JavaScript engine, no layout shift".
- Which logos, testimonials and photos the examples use (Unsplash photos, as earlier examples do; logos drawn as simple SVGs, not real brands).
- Sample data for Tree View, Command and Calendar examples.

## Decided in Batch 3, round 1: Marquee and Carousel motion (2026-12-15)

From `/proto/motion`, a landing section with a logo marquee, a feature ticker running the other way, and six testimonial slides. The user chose per question rather than one bundled direction ("I don't find any difference" between the three bundles, which differed mostly in numbers).

- **Marquee stops by slowing down:** on hover or focus its `playbackRate` eases from 1 to 0 over 600ms (ease-out cubic) and eases back up the same way. The pause button uses the same easing. With reduced motion it doesn't move at all.
- **Marquee defaults:** 40px per second, 48px edge fades.
- **Carousel autoplay shows a filling dot:** the current dot widens from 6px to a 24px pill that fills left to right until the next slide. Pausing (hover, focus, the pause button) holds the fill where it is; resuming continues from there instead of starting the wait over.
- **Carousel timing (my call):** 5s per slide, so the longest testimonial can be read; Embla's default `duration` of 25.
- **Room inside the clip:** both clip their content, so each leaves 4px of padding inside the clip (pulled back out with a negative margin) and an item's ring or focus glow is never cut off at the edge. The user caught the cut-off outlines in the prototype.

### Rejected

- **Stopping at once (Drift, Ticker):** the user preferred the gentler stop. Cost they accepted: the row drifts for about half a second after the pointer lands.
- **A line under the slides (Coast):** the filling dot ties the timer to where you are in the slides.
- **No progress at all (Drift):** a slide changes without warning.
- **30px/s with 96px fades, 64px/s with 24px fades:** slower felt static, faster pulled the eye from the headline.

## Decided in Batch 3, round 2: Tree View look (2026-12-15)

From `/proto/tree`, a code editor's file explorer with folders six levels deep, a very long file name and an empty folder. The user picked **Guides** and tuned it: "indent: 16px · row height: 32px · line strength: 0.04".

- **Guide lines:** a 1px rule down every open branch, centered under its chevron, in the text color at 4% opacity. Rules are decorative (`aria-hidden`, no pointer events).
- **Indent:** 16px per level. **Rows:** 32px, 44px on touch (`pointer-coarse:h-11`).
- **Selected row:** a neutral `bg-accent` fill and full-strength text. Other rows use muted text.
- **Hover:** `bg-accent/60` and full-strength text. **Focus:** the Bloom ring, drawn inside the row so the tree's scroll container can't clip it. Hover, focus and selection each read differently.
- **Chevron:** turns 90 degrees with Glide's 300ms `cubic-bezier(0.32, 0.72, 0, 1)`; branches open and close with the same Glide.
- **Empty branch:** shows "Empty folder" in muted text at the child indent, so opening it isn't a silent no-op.
- **Long labels** truncate with an ellipsis; the full label stays in the accessible name.
- Customize: the "lines" control from the spec becomes a `lines` prop on `Tree` (default true), so a dense sidebar can turn them off.

### Rejected

- **Flat** (no lines, a thin Acid bar and tint on the selected row, 12px indent, 28px rows): deep levels are hard to follow without lines.
- **Path** (lines only along the selected row's ancestors, a solid Acid selected row): the Acid row pulls the eye away from the page around the tree.
