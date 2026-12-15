# Components, layer 2: display, disclosure, overlays and navigation

Status: **approved by the user on 2026-12-15.**

## Intent

The form controls are the building blocks. This layer is what pages are made of: the things that show content, fold it away, lay it over the page and move people around a site. The user's brief: "drawers, sheets, sidebars, accordions, scrollarea, navigation menu, alert, alert dialog, avatar, breadcrumb, progress, separator, skeletons, tables, empty, item, collapsible, context menu, hover card. I want each of these components crafted with care, attention to details and perfection. check on https://ui.shadcn.com/docs/components/base/<component name>.md for details."

So each component matches shadcn's Base UI edition in parts and examples, and is finished to the same bar as the form controls: Hairline look, touch sizes, keyboard and screen reader behavior, reduced motion, a docs page with every example.

## Goals

1. All twenty components, plus Card and Tabs (below), in four batches, each component with its docs page.
2. Each docs page shows every example on shadcn's Base UI page for that component, minus the exceptions listed under "Examples".
3. One look: the Hairline values already decided for the form controls (8px radius, 32px controls, 44px on touch, 1px translucent borders, the Bloom focus ring, the popup surface). Nothing re-decided per component.
4. A prototype round, chosen by the user, before the three batches whose motion is a real choice: expand and collapse (Batch 2), sheets and drawers (Batch 3), the Sidebar (Batch 4).

## Non-goals

- Data Table. It is a guide built on the TanStack Table library, not a component. It comes later as its own piece; this layer builds the `Table` it sits on.
- RTL examples, as with the form controls.
- A Toast component. Where a shadcn example confirms with a toast (the Drawer demo), it confirms inline instead.
- Menubar, Toolbar, Meter and Toast, which Base UI has but the brief doesn't list.

## Anti-goals (failure even if it works)

- A component that looks like it came from a different library than the form controls beside it.
- Motion on something used a hundred times a day, or motion that keyboard users wait on.
- A sheet, drawer or sidebar that traps scroll, loses focus on close or can't be closed with Escape.
- A Sidebar that loads expanded and then snaps collapsed (a flash on refresh).
- An example that only works inside Next.js (`next/image`, `next/link` in registry code). Examples use `<img>` and `<a>`, or `render` for a link component.

## Approaches

How the components are built follows the existing system, so there was one sensible way, the same as the form controls: one registry file per component under `src/registry/perception/ui/`, built on `@base-ui/react@1.9.0` where Base UI has the primitive, styled with Tailwind on shadcn token names, shadcn part names, one docs page each with preview, Code tab, Customize panel, install tabs and API tables.

How the twenty were grouped and designed, the user picked from these:

- **Four batches with prototype rounds only where motion is a real choice (chosen).** Batch 1 has no motion to decide. Batches 2, 3 and 4 each start with a short prototype the user picks from. Everything else follows the approved look, and the user reviews it on its docs page.
- **A prototype round per component.** Twenty rounds of the user's time for decisions the Hairline look already answers.
- **No prototype rounds.** Fastest, but the three places where feel matters most would be my guess.

## The batches

### Batch 1: display (no prototype round)

Separator, Skeleton, Avatar, Alert, Progress, Breadcrumb, Empty, Item, Table, and **Card**.

Card is not in the brief. It is added because shadcn's Accordion, Collapsible and Skeleton examples use it, and rewriting those examples without it would drift from shadcn.

### Batch 2: disclosure (prototype: how sections expand and collapse)

Collapsible, Accordion, Scroll Area, and **Tabs**.

Tabs is not in the brief. It is added because shadcn's Collapsible "File Tree" example uses it.

The round decides: how a panel opens and closes (height, fade, both, timing), what the trigger's chevron does, and whether Accordion and Collapsible share one motion. Tabs and Scroll Area are not in the round.

### Batch 3: overlays (prototype: how sheets and drawers enter and how swiping feels)

Alert Dialog, Sheet, Drawer, Hover Card, Context Menu.

The round decides: the Sheet's entrance from each side, the Drawer's entrance, its swipe-to-dismiss feel and snap behavior, and the swipe handle's look. Alert Dialog, Hover Card and Context Menu are not in the round:

- **Alert Dialog** uses the Dialog's approved surface and its Morph motion (it grows from the button that opened it), from the `perceptionui` package, like the Dialog.
- **Hover Card** and **Context Menu** use the popup surface and item look the user approved for Select and Dropdown Menu (`src/registry/popup-look.ts`), and its 120ms fade.

### Batch 4: navigation (prototype: the Sidebar's look and how it collapses)

Navigation Menu, Sidebar.

The round decides: the Sidebar's look across shadcn's three variants (sidebar, floating, inset), how it collapses to icons and off screen, and the collapsed state's tooltips. Navigation Menu is not in the round: its panels use the popup surface, and moving between panels uses Base UI's size and position change at the popup's timing.

## Per component

Parts are shadcn's names. "Examples" is shadcn's list for the Base UI edition, read on 2026-12-15, without its RTL example. The docs-setup test pins each page's list, as it does for the form controls.

### Separator
- Base UI `Separator`. Parts: `Separator`. Prop: `orientation` (horizontal by default).
- Examples: Demo, Vertical, Menu, List.

### Skeleton
- Plain `div`. Parts: `Skeleton`. Shape and size come from `className`.
- Examples: Demo, Usage, Avatar, Card, Text, Form, Table.

### Avatar
- Base UI `Avatar`. Parts: `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount`. Prop: `size` (`sm`, `default`, `lg`; default `default`).
- Examples: Demo, Basic, Badge, Badge with Icon, Avatar Group, Avatar Group Count, Avatar Group with Icon, Sizes, Dropdown.

### Alert
- Plain markup with `role="alert"` only for the destructive variant (status otherwise). Parts: `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`. Prop: `variant` (`default`, `destructive`).
- Examples: Demo, Basic, Destructive, Action, Custom Colors.

### Progress
- Base UI `Progress`. Parts: `Progress`, `ProgressLabel`, `ProgressValue` (and the track and indicator inside `Progress`).
- Examples: Demo, Usage, With label and value, Label, Controlled (driven by the Slider).

### Breadcrumb
- Plain `nav`/`ol` markup. Parts: `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`. Links take `render` for a router link.
- Examples: Demo, Basic, Custom separator, Dropdown, Collapsed, Link component.

### Empty
- Plain markup. Parts: `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`, `EmptyContent`. Prop: `EmptyMedia` `variant` (`default`, `icon`).
- Examples: Demo, Outline, Background, Avatar, Avatar Group, InputGroup.

### Item
- Plain markup. Parts: `Item`, `ItemGroup`, `ItemSeparator`, `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemActions`, `ItemHeader`, `ItemFooter`. Props: `Item` `variant` (`default`, `outline`, `muted`), `size` (`default`, `sm`, `xs`), `render`; `ItemMedia` `variant` (`default`, `icon`, `image`).
- Examples: Demo, Variant, Size, Icon, Avatar, Image, Group, Header, Link, Dropdown.

### Table
- Plain `table` markup inside a horizontally scrolling wrapper. Parts: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`. Numbers right-aligned in tabular figures.
- Examples: Demo, Usage, Footer, Actions.

### Card
- Plain markup. Parts: shadcn's (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`).
- Examples: shadcn's Card page, read when Batch 1 is planned.

### Collapsible
- Base UI `Collapsible`. Parts: `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`.
- Examples: Demo, Usage, Controlled State, Basic, Settings Panel, File Tree. Settings Panel gets unique ids (shadcn's gives two inputs the same `id`).

### Accordion
- Base UI `Accordion`. Parts: `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`. Props from Base UI: `multiple`, `defaultValue`, `disabled`.
- Examples: Demo, Basic, Multiple, Disabled, Borders, Card.

### Scroll Area
- Base UI `ScrollArea`. Parts: `ScrollArea`, `ScrollBar` (`orientation`).
- Examples: Demo, Horizontal (with `<img>`, not `next/image`).

### Tabs
- Base UI `Tabs`. Parts: shadcn's (`Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`).
- Examples: shadcn's Tabs page, read when Batch 2 is planned.

### Alert Dialog
- Base UI `AlertDialog`. Parts: `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogMedia`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogCancel`, `AlertDialogAction`. Prop: `AlertDialogContent` `size` (`default`, `sm`). Cancel and Action take Button's `variant`.
- Examples: Demo, Basic, Small, Media, Small with Media, Destructive.

### Sheet
- Base UI `Dialog`, sliding from an edge. Parts: `Sheet`, `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter`, `SheetClose`. Props: `SheetContent` `side` (`top`, `right`, `bottom`, `left`; default `right`), `showCloseButton` (default true).
- Examples: Demo, Side, No Close Button.

### Drawer
- Base UI `Drawer` (swipe, snap points). Parts: `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerFooter`, `DrawerClose`, plus `DrawerPortal`, `DrawerOverlay`, `DrawerSwipeHandle`. Props as shadcn: `swipeDirection`, `showSwipeHandle`, `snapPoints`, `snapPoint`, `onSnapPointChange`, `modal`, `disablePointerDismissal`.
- Examples: Demo, Swipe Handle, Position, Nested, Non Modal, Snap Points, Responsive (Dialog on wide screens, Drawer on narrow). The Demo confirms inline instead of with a toast.

### Hover Card
- Base UI `PreviewCard`, named `HoverCard`. Parts: `HoverCard`, `HoverCardTrigger`, `HoverCardContent`. Props: trigger `delay`, `closeDelay`; content `side`, `align`.
- Examples: Demo, Usage, Trigger Delays, Positioning, Basic, Sides.
- Hover only enhances: the card's content is also reachable without hover (the trigger is a link to the same place).

### Context Menu
- Base UI `ContextMenu`. Parts: shadcn's fourteen, mirroring Dropdown Menu. Item `variant="destructive"`.
- Examples: Demo, Usage, Basic, Submenu, Shortcuts, Groups, Icons, Checkboxes, Radio, Destructive, Sides. Shortcuts use `Kbd`; the radio indicator matches Dropdown Menu's. The trigger says "Right click here" on a mouse and "Long press here" on touch.

### Navigation Menu
- Base UI `NavigationMenu`. Parts: `NavigationMenu`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink`, `NavigationMenuIndicator`, and the `navigationMenuTriggerStyle()` helper.
- Examples: Demo, Link Component.

### Sidebar
- shadcn's twenty-one parts and `useSidebar`: `SidebarProvider` (`defaultOpen`, `open`, `onOpenChange`), `Sidebar` (`side`, `variant` sidebar/floating/inset, `collapsible` offcanvas/icon/none), `SidebarHeader`, `SidebarFooter`, `SidebarContent`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarGroupAction`, `SidebarGroupContent`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton` (`isActive`, `size`, `tooltip`, `render`), `SidebarMenuAction` (`showOnHover`), `SidebarMenuBadge`, `SidebarMenuSub`, `SidebarMenuSubItem`, `SidebarMenuSubButton`, `SidebarMenuSkeleton`, `SidebarRail`, `SidebarInset`, `SidebarTrigger`.
- On narrow screens it is a Sheet. Cmd+B (Ctrl+B elsewhere) toggles it.
- **It remembers its state** in a `sidebar_state` cookie. The component writes it; the app reads it on the server and passes `defaultOpen`, so the page loads in the right state with no flash. The docs show the Next.js version of that read.
- Examples: the collapse-to-icons demo, plus shadcn's Usage, Controlled, Header, Footer, Content, Group (including collapsible), Menu, Menu Button, Menu Action, Menu Sub, Menu Badge, Menu Skeleton, Trigger, Rail, Inset.
- **All sixteen examples are live on the docs page (the user's decision),** each in its own framed preview, because a Sidebar is a whole-page layout:
  - A framed preview renders one example as a full page at its own route, shown in an `iframe` inside the usual preview box, with the same Preview and Code tabs. Batch 4 builds it; later page-sized components can use it.
  - Frames load lazily, as they scroll near, so the page doesn't load sixteen pages up front.
  - Frames follow the site's theme, including when it is toggled while the page is open.
  - Each frame starts in the state its example sets and does not read the saved `sidebar_state` cookie, so toggling one example never changes another. Cmd+B toggles only the frame that has focus.
  - Each example sets its frame's height; the default is tall enough for the demo's full menu.
  - The docs test learns that a framed example counts as shown.

## Constraints

- `@base-ui/react@1.9.0`, pinned, as with every component.
- Lucide icons only; no text characters used as icons.
- No em dash, en dash or ellipsis character anywhere; three dots for an ellipsis.
- shadcn token names and the `.dark` class, so copied components take on the host project's colors.
- Touch: anything tappable is 44px on coarse pointers, as the form controls do.
- Reduced motion: anything that moves gets a path without the movement.
- Only components using the Morph depend on the `perceptionui` package: Dialog and Alert Dialog. The registry rule that says "only the Dialog" is widened to these two.
- Every focusable part uses the Bloom focus ring.

## Left to the builder

- Copy and placeholder data for every example, kept as worst-case as the form-control examples (long names, many rows).
- Customize panel controls per component, following the existing rules (selects for options, sliders for numbers, no code box).
- Docs navigation order: the existing alphabetical list in `content/docs/components/meta.json`.

## Calls I made (for the user to check)

1. **Card and Tabs are added** to the layer, because shadcn's examples for four of the listed components use them.
2. **Data Table is left for later**; Table is built now.
3. **Skeleton's loading style** (pulse, shimmer or still) is decided by me in Batch 1 and recorded there, as agreed.
4. **Alert Dialog grows from its trigger** with the Dialog's Morph, rather than a plain centered entrance, so the two read as one family.
5. **The Sidebar remembers its state in a cookie** the server reads. shadcn's Base UI page doesn't persist it.
6. **The Drawer demo confirms inline,** since there is no Toast component.
7. **Examples use `<img>` and `<a>`** where shadcn uses `next/image` and `next/link`, so they work outside Next.js.
8. **How the Sidebar's framed previews behave:** lazy loading, following the theme, ignoring the saved cookie, and a per-example height (details under Sidebar).

## Decided in Batch 1

- **Skeleton pulses** (opacity between 1 and 0.5 over 2s, Tailwind's `animate-pulse`), only when motion is allowed; with reduced motion it stands still. Not a shimmer: a sweep runs at a different speed on each width unless it paints a page-wide background, which costs paint on long lists. Not still by default: a still block reads as broken content rather than loading.
- **Indeterminate Progress is a centered third of the track at 60%, pulsing** only when motion is allowed and still otherwise. Not a sliding bar: a slide needs its own `@keyframes`, which would have to be copied into the user's stylesheet or come from the `perceptionui` package. Not a full-width pulsing bar: it reads as a nearly finished bar, and as a finished one when it stands still.

## Decided in Batch 2 (prototype round, 2026-12-15)

Expand and collapse: **Glide**, picked from three directions at `/proto/disclosure`. Accordion and Collapsible share it.

- **Height** eases from 0 to Base UI's measured `--accordion-panel-height` / `--collapsible-panel-height` over **300ms**, `cubic-bezier(0.32, 0.72, 0, 1)`, and back to 0 on close.
- **Content** fades in and rises **4px** just behind the height: opacity over 180ms (0.6 x duration) after a 75ms delay, the rise over 240ms after 30ms. On close it leaves first: opacity and rise over 120ms with no delay, so the content is gone before the height finishes folding.
- **Chevron** (`ChevronDown`) turns **180°** with the panel's timing.
- **Trigger:** the hover underlines the label. Sections are separated by a hairline border; no card or fill.
- **Reduced motion:** nothing moves. The height and chevron change at once, and the content only fades, in 150ms.
- Closed panels keep `hiddenUntilFound`, so the browser's find searches and opens them.

Rejected:
- **Snap** (height only, 160ms, no fade, plus turning into a cross): quick for dense settings, but a long answer pops in rather than arriving, and the cross reads as "close" or "delete".
- **Lift** (the open section becomes a raised card, a 90° disclosure chevron at the start): makes the open answer stand apart, but the card and indent take room and feel heavy on a dense page, and it is louder than the Hairline look elsewhere.

## Decided in Batch 3 (prototype round, 2026-12-15)

Sheets and drawers: **Recede** is the default, and **Float** is a variant (decided from `/proto/overlays`).

- **Recede (default):** the panel slides fully in from its edge and sits flush against it, with only the inside corners rounded (16px). The page behind shrinks to 0.96 and moves down 10px with 16px top corners, against a black background. While a drawer is dragged, the page grows back and the backdrop fades in step with the finger (`--drawer-swipe-progress`).
  - Timing: 450ms open, `cubic-bezier(0.32, 0.72, 0, 1)` for the panel, backdrop and page alike; close takes 0.75 of that, scaled by the swipe's speed (`--drawer-swipe-strength`). No transition while a finger drags.
  - Backdrop: black at 35%.
- **Float (`variant="floating"`):** the panel is a card 8px from the screen edges with all corners rounded (16px), and it travels only 24px while fading in, over 380ms on the same curve. Its backdrop is black at 40% with a 4px blur.
- **The page recedes only when the app is wrapped** in the receding parts (Base UI's `Drawer.Provider`, `Drawer.IndentBackground`, `Drawer.Indent`). Without them, sheets and drawers still work and the page simply stays put. The page effect is the wrapper's, so it applies to Float too when the app is wrapped.
- **Drawer handle:** a 40 x 4px pill, 40% muted foreground, 10px from the top (32px wide on Float). Snap points use `--drawer-snap-point-offset`, and the surface continues 3rem below the screen so dragging up never shows a gap (not on Float).
- **Reduced motion:** nothing travels and the page doesn't recede; panels only fade, in 150ms. A drawer still follows the finger.
- **Touch:** on open, focus goes to the panel itself on touch screens, so the keyboard doesn't pop up; with a fine pointer it goes to the first field.

Rejected:
- **Flush** (the same slide with the page standing still): the calm default, but it adds nothing the library's brief asks for. Recede without the wrapper behaves exactly like Flush, so nothing is lost.
- **Float as the default:** a floating card reads less like a sheet attached to the screen and suits tall, snapping drawers poorly. Kept as the `floating` variant instead.

Calls I made from this decision:
- **Sheet is built on Base UI `Drawer`, not `Dialog`** (this replaces the Sheet line above). Only drawers tell the receding wrapper they are open, and Drawer gives sheets swipe-to-dismiss toward their own edge (`swipeDirection` follows `side`). The parts and props listed for Sheet stay the same.
- **`variant` is a prop on `SheetContent` and `DrawerContent`** (`default` | `floating`).

## Decided in Batch 4 (prototype round, 2026-12-15)

Sidebar: **all three directions ship**, as shadcn's `variant` and `collapsible` props (decided from `/proto/sidebar`). The user's call: Rail, Inset and Peek are each a legitimate sidebar, the way shadcn offers several.

- **Looks (`variant`):**
  - `sidebar` (default, Rail's look): flush to its edge, the `sidebar` surface, a 1px `sidebar-border` on its inner side.
  - `inset` (Inset's look): the sidebar has no border and sits on the `sidebar` surface; `SidebarInset` is a card with an 8px margin and 12px corners, a 1px `sidebar-border` ring and a faint shadow. Its surface is `color-mix(in oklch, var(--background), var(--card) 75%)`, because in dark mode `--sidebar` and `--background` are the same color and the card must still lift. When the sidebar is open, the card's inner-side margin is 0.
  - `floating` (Peek's look): a card 8px from the window's edges, 12px corners, a 1px `sidebar-border` ring and a faint shadow; a larger shadow while it peeks over the page.
- **Collapse modes (`collapsible`):**
  - `offcanvas` (default, as in shadcn): slides fully off its edge; the page widens.
  - `icon`: narrows to a 48px rail of icons (`--sidebar-width-icon: 3rem`), every icon centered. Labels, group labels, badges, actions and sub-menus fade out with the width; each menu button shows its `tooltip` on the far side only while collapsed. Rows become 32px squares, so a hover never shows a cut-off bar. A sub-menu opened from the rail expands the sidebar first.
  - `peek` (new, not in shadcn): collapses like `icon`, and then opens **over** the page without moving it: after the pointer rests on it for 120ms, or at once when keyboard focus enters it. It closes 300ms after the pointer leaves, on Escape, or on a click outside, and stays open while a menu from it is open or focus is inside it. `SidebarPin` (a header button, "Keep open" / "Unpin") switches between pinned open and peeking. On touch screens there is no hover, so it behaves like `icon`.
  - `none`: fixed open.
  - Any look works with any mode.
- **Timing:** width and position ease over 220ms, `cubic-bezier(0.32, 0.72, 0, 1)` (shadcn uses 200ms linear); labels fade on the same timing. Reduced motion: no transition.
- **Sizes:** 256px open (`--sidebar-width: 16rem`), 48px icon rail, 18rem as a Sheet on phones. Rows are 32px (44px on touch); the header and footer buttons are 48px.
- **Phones (below 768px):** every look becomes a Sheet from its side, with the page receding behind it when the app is wrapped, as decided in Batch 3. Cmd+B toggles the Sheet there.
- **Rail:** `SidebarRail` is a 16px strip on the inner edge that collapses or expands on click, fine pointers only, out of the tab order (Cmd+B and the trigger cover the keyboard).

Rejected: nothing. All three directions ship; the only change from the prototype is that its looks and collapse behaviors become independent props, so Peek's floating card can also collapse off-canvas, and Rail's look can also peek.
