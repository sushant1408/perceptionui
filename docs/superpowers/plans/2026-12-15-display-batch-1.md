# Display Components (Layer 2, Batch 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the display components (Card, Separator, Skeleton, Avatar, Alert, Progress, Breadcrumb, Empty, Item, Table) in the Hairline look, each with a docs page showing shadcn's examples.

**Architecture:** The existing system: one registry file per component in `src/registry/perception/ui/`, on `@base-ui/react@1.9.0` where Base UI has the primitive (Separator, Avatar, Progress; `useRender` for the `render` prop on BreadcrumbLink and Item), plain markup otherwise. Examples in `src/registry/perception/examples/`, entries in `registry.json` and `src/components/docs/registry-index.tsx`, a Customize panel in `src/components/docs/customize/` where options change the look, an MDX page per component in `content/docs/components/`, listed in `meta.json`. Card comes first because the Skeleton examples use it.

**Tech Stack:** Next.js 16.5, Tailwind CSS 4.3, Base UI 1.9.0 (`separator`, `avatar`, `progress`, `use-render`), Lucide, Fumadocs 16, Vitest 4 with happy-dom.

**Spec:** `docs/superpowers/specs/2026-12-15-components-layer-2-design.md`, "Batch 1: display" and "Per component". Shadcn's example lists were read on 2026-12-15 from `https://ui.shadcn.com/docs/components/base/<name>.md`. Each task names the examples to build. Where shadcn's "Usage" is a single snippet it lives in the page's Usage section (every page has one), not as a preview; shadcn's Progress "With label and value" and "Label" show the same thing, so they are one example.

**Branch:** `feat/display-components`, created from `fix/docs-link-intent` (stacked; that branch is unpushed). Never push without asking.

## Global Constraints

- Everything in the form-controls plans' Global Constraints still holds: shadcn tokens only, `data-slot` on every part, `className` merged last through `cn`, `@base-ui/react@1.9.0` and the utils URL in every `registry:ui` item that imports Base UI, `lucide-react` listed exactly when imported, no `perceptionui` dependency in this batch, no em dash, en dash or ellipsis character, Lucide icons only, every formatted number pins `locale="en-US"`, commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Focus (Bloom):** every focusable part rests with `outline-1 -outline-offset-1 outline-transparent`, focuses with `focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20`, and lists `outline-color,box-shadow` in its `transition-[...]` (150ms ease-out). The registry test "focus blooms" enforces it.
- **Radii:** containers (Card, Alert, Empty outline) `rounded-xl` (12px); rows and controls (Item, Breadcrumb links) `rounded-lg` (8px) or smaller per nesting (inner = outer minus padding).
- **Images** (AvatarImage, ItemMedia image, Card image) carry `outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10`, never a tinted color.
- **Touch:** anything tappable is at least 44px on coarse pointers, by size or an invisible `before:` hit area that doesn't overlap its neighbor.
- **Hover** styles only through Tailwind's `hover:` (gated to hover devices).
- **Examples:** real copy and worst-case content (long names, many rows). No `next/image` or `next/link` in registry code: `<img>` with `width`/`height`, `<a>`, or `render`. No RTL examples. No nested interactive elements (no button inside a link).
- **Docs pages:** the sections the other component pages have, in order (Installation, Usage, Composition, Examples, API reference, Accessibility); API reference through `PropsTable` for components with own props (as `button.mdx`), a sentence otherwise (as `kbd.mdx`). Each page's examples are pinned in `requiredExamples` in `src/app/docs-setup.test.ts`.
- **Customize panels** (where named): selects for options, sliders for numbers, no code box, and at defaults the panel renders exactly the component's `-demo` example (`customize.test.tsx` checks this).

## Review Focus

1. **A broken or missing avatar image** shows the fallback, never a broken-image icon, and a fast-loading image doesn't flash the fallback first. DOM tests in Task 4.
2. **Progress with no value** (`value={null}`) is indeterminate: no number shown, no `aria-valuenow`, a moving bar that stands still under reduced motion; every `<Progress` pins a locale. Tests in Task 6.
3. **A long breadcrumb trail on a 375px screen** wraps instead of overflowing; the current page has `aria-current="page"` and the separators are hidden from screen readers. Tests in Task 7, checked in the browser in Task 11.
4. **A table wider than its container** scrolls inside its wrapper and never widens the page at 375px. Test in Task 10, checked in the browser in Task 11.
5. **An Item rendered as a link** is one link: the whole row is the hit area with hover and the Bloom ring, and no example nests a button inside it. Tests in Task 9.

---

### Task 1: Branch, spec and plan

**Files:** Commit `docs/superpowers/specs/2026-12-15-components-layer-2-design.md` and this plan. Modify `src/registry/registry.test.ts`: the locale rule (every formatted number pins `locale="en-US"`) widens to `<Progress`.

- [ ] **Step 1:** `git switch -c feat/display-components` from `fix/docs-link-intent`.
- [ ] **Step 2: Widen the rule:** add `<Progress` to the locale rule's component list. Run `pnpm test src/registry/registry.test.ts` - Expected: PASS (no Progress yet; the rule bites in Task 6, where its examples are written to it).
- [ ] **Step 3: Commit** `docs: layer 2 design and Batch 1 plan`.

### Task 2: Card

**Files:** Create `card.tsx`, `card.test.tsx`; examples `card-demo` (a login card: CardAction "Sign up" link button, email and password Fields, footer with "Log in" and "Log in with Google"), `card-small` (`size="sm"`, a feature card with a three-item list using `ChevronRight`, a small primary and a small outline button), `card-spacing` (a ToggleGroup switching `--card-spacing` between 16, 20, 24 and 32px on the login card), `card-edge-to-edge` (Terms of Service with a scrolling block running edge to edge via `-mx-(--card-spacing)`, Decline and Accept in the footer), `card-image` (an `<img>` before the header, a secondary Badge "Featured" in CardAction, "View event" button); `card.controls.tsx` (`size` select default/sm); `card.mdx`. Modify `registry.json`, `registry-index.tsx`, `controls-index.ts`, `meta.json`, `docs-setup.test.ts`.

**Interfaces:**
- Produces: `Card({ size = "default", className, ...props }: { size?: "default" | "sm" } & React.ComponentProps<"div">)` with `data-slot="card"` and `data-size`; root `group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] data-[size=sm]:[--card-spacing:--spacing(3)]`; `CardHeader` (grid, `px-(--card-spacing)`, two columns when it has a `card-action`), `CardTitle` (`text-base font-medium leading-snug`), `CardDescription` (`text-muted-foreground`), `CardAction` (top-right cell of the header grid), `CardContent` (`px-(--card-spacing)`), `CardFooter` (`flex items-center border-t bg-muted/50 p-(--card-spacing)`, and the card drops its bottom padding when a footer is last). A first-child `<img>` runs edge to edge with the top radius. Later tasks only use these names.

- [ ] **Step 1: Failing tests:** `"the card is a 12px container with a translucent ring"`, `"sm tightens the spacing variable"` (`data-size="sm"` and the sm class), `"the header makes room for an action"`, `"a footer sits on a muted band with a top border"`, `"a className width wins"`, `"no site-only tokens"`.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/card` - Expected: FAIL.
- [ ] **Step 3: Implement**, the examples, panel and page.
- [ ] **Step 4: Run** `pnpm test` and `pnpm exec tsc --noEmit` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Card, with docs`.

### Task 3: Separator and Skeleton

**Files:** Create `separator.tsx`, `separator.test.tsx`, `skeleton.tsx`, `skeleton.test.tsx`; examples `separator-demo` (a title block, a separator, a paragraph), `separator-vertical` (Blog, Docs, Source links with vertical separators), `separator-menu` (described items with vertical separators, some hidden below `md`), `separator-list` (a `dl` with horizontal separators between rows), `skeleton-demo` (a circle and two lines), `skeleton-avatar`, `skeleton-card` (a Card with a skeleton header and media), `skeleton-text` (three lines, the last shorter), `skeleton-form` (label and input placeholders), `skeleton-table` (five rows); `separator.controls.tsx` (`orientation` select); `separator.mdx`, `skeleton.mdx`. Append the Skeleton decision to the spec's Calls section. Modify the shared files as in Task 2.

**Decision (mine, as the spec agreed):** Skeleton **pulses** (Tailwind `animate-pulse`: opacity between 1 and 0.5 over 2s), only under `motion-safe:`; with reduced motion it is still. Not shimmer: a sweep runs at a different speed on each width unless it paints a page-wide background, which costs paint on long lists. Base `rounded-md bg-muted`.

**Interfaces:**
- Produces: `Separator({ orientation = "horizontal", className, ...props }: BaseSeparator.Props)`, `data-slot="separator"`, `shrink-0 bg-border`, 1px tall and full width when horizontal, 1px wide and `self-stretch` when vertical (style from the orientation attribute Base UI 1.9 sets; check `node_modules/@base-ui/react/docs/react/components/separator.md`). `Skeleton(props: React.ComponentProps<"div">)`, `data-slot="skeleton"`, `aria-hidden`.

- [ ] **Step 1: Failing tests:** `"a separator is a 1px border-colored line in either orientation"`, `"it is a separator to assistive tech, with its orientation"`, `"a skeleton pulses only when motion is allowed"` (`motion-safe:animate-pulse`, no bare `animate-pulse`), `"a skeleton is hidden from screen readers"`, `"a className size wins"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel, pages, the spec note.
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Separator and Skeleton, with docs`.

### Task 4: Avatar

**Files:** Create `avatar.tsx`, `avatar.test.tsx`, `avatar.dom.test.tsx`; examples `avatar-demo` (a grayscale image avatar, one with a green badge, a group of three with a "+3" count), `avatar-basic`, `avatar-badge`, `avatar-badge-icon` (a `Plus` in the badge), `avatar-group`, `avatar-group-count`, `avatar-group-icon` (`Plus` as the count), `avatar-sizes`, `avatar-dropdown` (an avatar as a DropdownMenu trigger on a round ghost icon Button with `aria-label`); `avatar.controls.tsx` (`size` select sm/default/lg); `avatar.mdx`. Images are local or inline-safe URLs that work offline in tests.

**Interfaces:**
- Produces: `Avatar({ size = "default", className, ...props }: { size?: "sm" | "default" | "lg" } & BaseAvatar.Root.Props)`, `data-slot="avatar"`, `data-size`, `relative flex shrink-0 rounded-full select-none`, sizes `size-6` / `size-8` / `size-10`; `AvatarImage` (`aspect-square size-full rounded-full object-cover` plus the image outline); `AvatarFallback` (`flex size-full items-center justify-center rounded-full bg-muted text-muted-foreground`, text `text-xs` at sm and default, `text-sm` at lg; passes Base UI's `delay`); `AvatarBadge` (`absolute end-0 bottom-0 rounded-full bg-primary text-primary-foreground ring-2 ring-background`, a quarter of the avatar, icons scaled to fit); `AvatarGroup` (`group/avatar-group flex -space-x-2`, each avatar `ring-2 ring-background`); `AvatarGroupCount` (sized like its siblings by reading their `data-size` through `group-has-data-[size=...]/avatar-group:`, `bg-muted text-muted-foreground text-xs`).

- [ ] **Step 1: Failing tests:** `"sizes are 24, 32 and 40px"`, `"the image has a neutral 10% outline"`, `"a group overlaps with a background ring"`, `"the count matches its siblings' size"`, `"no site-only tokens"`; DOM `"with no image the fallback shows"`, `"an image that errors shows the fallback, not a broken image"`, `"the fallback waits its delay before showing"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel, page.
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Avatar, with docs`.

### Task 5: Alert

**Files:** Create `alert.tsx`, `alert.test.tsx`; examples `alert-demo` (a "Payment successful" alert and a "New feature" alert), `alert-basic` (icon, title, description), `alert-destructive` (`CircleAlert`, a failed-payment message), `alert-action` (AlertAction with a small Button), `alert-colors` (amber classes in both themes, passing contrast); `alert.controls.tsx` (`variant` select); `alert.mdx`.

**Interfaces:**
- Produces: `Alert({ variant = "default", className, ...props }: { variant?: "default" | "destructive" } & React.ComponentProps<"div">)`, `data-slot="alert"`, `role="alert"` for destructive and `role="status"` for default (the spec), `relative grid w-full gap-0.5 rounded-xl border bg-card px-4 py-3 text-sm text-card-foreground`, a leading svg puts it in a `16px 1fr` grid (`has-[>svg]:grid-cols-[--spacing(4)_1fr] has-[>svg]:gap-x-3`, svg `size-4 translate-y-0.5`); destructive `text-destructive` with its description at `text-destructive/90` (both checked against `bg-card` contrast in the test); `AlertTitle` (`font-medium`), `AlertDescription` (`text-muted-foreground`, `text-pretty`), `AlertAction` (`absolute end-3 top-2.5`; the title leaves room for it with `has-data-[slot=alert-action]:pe-24`).

- [ ] **Step 1: Failing tests:** `"default is a status, destructive an alert"`, `"an icon sets the two-column grid"`, `"an action sits top-right and the text makes room"`, `"destructive text keeps 4.5:1 on the card"` (via `src/brand/contrast.ts` and the theme tokens, both themes), `"no site-only tokens"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel, page.
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Alert, with docs`.

### Task 6: Progress

**Files:** Create `progress.tsx`, `progress.test.tsx`, `progress.dom.test.tsx`; examples `progress-demo` (13, then 66 after 500ms), `progress-label` (ProgressLabel "Upload progress" and ProgressValue), `progress-controlled` (a Slider driving the value), `progress-indeterminate` (`value={null}`, "Preparing export"); `progress.mdx`. No Customize panel: the demo animates from 13 to 66, so no panel could render exactly it at defaults, and the Controlled example already puts the value on a slider.

**Interfaces:**
- Produces: `Progress({ className, children, ...props }: BaseProgress.Root.Props)`, `data-slot="progress"`, root `flex w-full flex-wrap items-center gap-x-3 gap-y-2`, rendering `children` then the track and indicator; track `h-1 w-full overflow-hidden rounded-full bg-muted` (`data-slot="progress-track"`); indicator `h-full rounded-full bg-primary transition-[width] duration-500 ease-out motion-reduce:transition-none` (width as Base UI sets it; a 4px bar with no layout dependents); indeterminate (`data-indeterminate`) shows a third-width bar sliding across with a `translate` keyframe, 1.5s linear infinite, `motion-reduce:` a still bar at half opacity. `ProgressLabel` (`text-sm font-medium`), `ProgressValue` (`ms-auto text-sm text-muted-foreground tabular-nums`).

- [ ] **Step 1: Failing tests:** `"the track is 4px and the indicator primary"`, `"the indicator eases width and stops under reduced motion"`, `"indeterminate slides and stands still under reduced motion"`, `"the value uses tabular figures"`; DOM `"it is a progressbar with its value and label"` (`role="progressbar"`, `aria-valuenow="66"`, labelled by ProgressLabel), `"no value means no number and no aria-valuenow"`. The registry locale rule now covers each `<Progress` example.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples (each `locale="en-US"`), panel, page.
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Progress, with docs`.

### Task 7: Breadcrumb

**Files:** Create `breadcrumb.tsx`, `breadcrumb.test.tsx`; examples `breadcrumb-demo` (Home, an ellipsis opening a DropdownMenu of hidden levels, Components, Breadcrumb), `breadcrumb-basic` (Home, Components, page, plain `href`), `breadcrumb-separator` (a `Dot` separator), `breadcrumb-dropdown` (a DropdownMenu on "Components"), `breadcrumb-collapsed` (BreadcrumbEllipsis in place of middle levels), `breadcrumb-link` (a small `AppLink` defined in the example stands in for a router link, passed through `render`); `breadcrumb.mdx`. Modify `registry.json` with `@base-ui/react@1.9.0` (for `useRender`).

**Interfaces:**
- Produces: `Breadcrumb` (`nav`, `aria-label="Breadcrumb"`), `BreadcrumbList` (`ol`, `flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground break-words sm:gap-2.5`), `BreadcrumbItem` (`li`, `inline-flex items-center gap-1.5`), `BreadcrumbLink({ render, className, ...props }: useRender.ComponentProps<"a">)` (`relative rounded-[4px] transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground`, the Bloom ring, a `before:absolute before:-inset-x-1 before:-inset-y-3` hit area so a 20px link is 44px tall), `BreadcrumbPage` (`span`, `aria-current="page"`, `font-normal text-foreground`), `BreadcrumbSeparator` (`li`, `role="presentation" aria-hidden`, default `ChevronRight` `size-3.5`, `children` replace it), `BreadcrumbEllipsis` (`span`, `aria-hidden`, `MoreHorizontal` `size-4` in a `size-5` box; when it is a menu trigger the trigger Button carries `aria-label="Show hidden levels"`).

- [ ] **Step 1: Failing tests:** `"the trail is a labelled nav with an ordered list"`, `"the current page is marked and not a link"`, `"separators and the ellipsis are hidden from screen readers"`, `"a link renders through render"` (an `AppLink` element receives `href` and the classes), `"links get the Bloom ring and a 44px hit area"`, `"the list wraps"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, page.
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Breadcrumb, with docs`.

### Task 8: Empty

**Files:** Create `empty.tsx`, `empty.test.tsx`; examples `empty-demo` (a `FolderOpen` icon, "No projects yet", a description, "Create project" and "Import project" Buttons, a "Learn more" link Button with `ArrowUpRight`), `empty-outline` (dashed border), `empty-background` (muted background, a Refresh Button with `RefreshCw`), `empty-avatar` (an offline user's Avatar), `empty-avatar-group` (three avatars, an "Invite members" Button), `empty-input-group` (a 404 with an InputGroup search and a `/` Kbd hint); `empty.mdx`.

**Interfaces:**
- Consumes: `Avatar` parts (Task 4).
- Produces: `Empty` (`flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-xl border-dashed p-6 text-center text-balance md:p-12`; the outline example adds `border`), `EmptyHeader` (`flex max-w-sm flex-col items-center gap-2`), `EmptyMedia({ variant = "default" }: { variant?: "default" | "icon" } & React.ComponentProps<"div">)` (icon: `flex size-10 items-center justify-center rounded-lg bg-muted text-foreground [&_svg]:size-6`), `EmptyTitle` (`text-lg font-medium tracking-tight`), `EmptyDescription` (`text-sm text-muted-foreground text-pretty`, links underlined with `hover:text-foreground`), `EmptyContent` (`flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm`).

- [ ] **Step 1: Failing tests:** `"icon media is a 40px muted tile"`, `"the title is a heading-weight line, the description muted and pretty-wrapped"`, `"content is capped at max-w-sm"`, `"no site-only tokens"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, page (the API reference documents `EmptyMedia`'s variant through PropsTable).
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Empty, with docs`.

### Task 9: Item

**Files:** Create `item.tsx`, `item.test.tsx`; examples `item-demo` (an outline item with a "Review" action, and a small link item "Your profile has been verified." with `ChevronRight`), `item-variant` (default, outline, muted), `item-size` (default, sm, xs), `item-icon` (a `ShieldAlert` security alert with a Review button), `item-avatar` (one user, and a stacked group with an Invite button), `item-image` (a music list with `<img>` thumbnails, rendered as links), `item-group` (people in an ItemGroup with ItemSeparators), `item-header` (a grid of cards with ItemHeader images), `item-link` (items rendered as `<a>` with a trailing `ChevronRight` or `ExternalLink`), `item-dropdown` (items inside a DropdownMenu); `item.controls.tsx` (`variant`, `size` selects); `item.mdx`. Modify `registry.json` with `@base-ui/react@1.9.0` (for `useRender`).

**Interfaces:**
- Consumes: `Avatar` (Task 4), `Separator` (Task 3).
- Produces: `Item({ variant = "default", size = "default", render, className, ...props }: { variant?: "default" | "outline" | "muted"; size?: "default" | "sm" | "xs" } & useRender.ComponentProps<"div">)`, `data-slot="item"`, `group/item flex flex-wrap items-center rounded-lg border border-transparent text-sm transition-[background-color,border-color,outline-color,box-shadow] duration-150 ease-out` with the Bloom ring; outline `border-border`, muted `bg-muted/50`; sizes default `gap-4 p-4`, sm `gap-2.5 px-4 py-3`, xs `gap-2 px-3 py-2`; rendered as a link it gets `hover:bg-accent/50`. `ItemGroup` (`role="list"`, `flex flex-col`), `ItemSeparator` (a horizontal Separator, `my-0`), `ItemMedia({ variant = "default" })` (icon: `size-8 rounded-md border bg-muted [&_svg]:size-4`; image: `size-10 overflow-hidden rounded-md`, the image outline on its img), `ItemContent` (`flex flex-1 flex-col gap-1`), `ItemTitle` (`font-medium leading-snug`), `ItemDescription` (`text-muted-foreground line-clamp-2 text-pretty`), `ItemActions` (`flex items-center gap-2`), `ItemHeader` and `ItemFooter` (`flex basis-full items-center justify-between gap-2`).

- [ ] **Step 1: Failing tests:** `"variants and sizes"`, `"rendered as a link, the whole row is the link with hover and the Bloom ring"`, `"a group is a list"`, `"media image carries the neutral outline"`, `"no example puts a button inside a link item"` (renders every `item-*` example and finds no `a button`, `a a`), `"no site-only tokens"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, panel, page.
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Item, with docs`.

### Task 10: Table

**Files:** Create `table.tsx`, `table.test.tsx`; examples `table-demo` (seven invoices: invoice, status, method, amount; a caption and a footer total), `table-footer` (the first three invoices with a footer), `table-actions` (products with a per-row DropdownMenu on an icon Button labelled "Open menu", a destructive "Delete" item); `table.mdx`.

**Interfaces:**
- Produces: `Table` (a `div` wrapper `data-slot="table-container"`, `relative w-full overflow-x-auto`, around `table` `w-full caption-bottom text-sm`), `TableHeader` (`[&_tr]:border-b`), `TableBody` (`[&_tr:last-child]:border-0`), `TableFooter` (`border-t bg-muted/50 font-medium [&>tr]:last:border-b-0`), `TableRow` (`border-b transition-colors duration-150 ease-out hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted`), `TableHead` (`h-10 px-2 text-start align-middle font-medium whitespace-nowrap text-foreground`), `TableCell` (`p-2 align-middle whitespace-nowrap`), `TableCaption` (`mt-4 text-sm text-muted-foreground`). Amount columns in the examples are `text-end tabular-nums`, money formatted with `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`.

- [ ] **Step 1: Failing tests:** `"the table scrolls inside its wrapper"`, `"rows highlight on hover and when their menu is open"`, `"the footer sits on a muted band"`, `"amounts are right-aligned tabular figures"` (checked on `table-demo`), `"the row menu trigger is labelled"`.
- [ ] **Step 2: Run** - Expected: FAIL.
- [ ] **Step 3: Implement**, examples, page.
- [ ] **Step 4: Run** `pnpm test`, `tsc` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Table, with docs`.

### Task 11: Polish pass

**Files:** Whatever the pass finds.

- [ ] **Step 1:** In the browser (dev server, `perceptionui-dev`), open every new page in dark and light and at 375px: every example renders, nothing overflows sideways (Review Focus 3 and 4), images show their outline, the Bloom ring appears on keyboard focus of breadcrumb links, item links and the avatar and table menu triggers, Skeleton stands still with reduced motion emulated, the console is clean.
- [ ] **Step 2:** Fix what the pass finds, each with a failing test first where a test can catch it.
- [ ] **Step 3: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build` - Expected: PASS, every docs page static.
- [ ] **Step 4: Commit** `fix: Batch 1 polish pass` (if anything changed).
