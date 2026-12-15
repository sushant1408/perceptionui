# Navigation Components (Layer 2, Batch 4) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Navigation Menu and Sidebar. The Sidebar has three looks (`sidebar`, `inset`, `floating`) and four collapse modes (`offcanvas`, `icon`, `peek`, `none`), as the user decided from the prototype. Its docs page shows every example live, each in a framed preview, which this batch builds for any page-sized component.

**Architecture:** The existing system, as in Batches 1 to 3: one registry file per component in `src/registry/perception/ui/` on `@base-ui/react@1.9.0`, examples in `src/registry/perception/examples/`, entries in `registry.json` and `src/components/docs/registry-index.tsx`, and an MDX page per component.
- **Navigation Menu** is Base UI `NavigationMenu` with the shared popup look (`src/registry/popup-look.ts`).
- **Sidebar** is one file, `sidebar.tsx`: a context provider plus shadcn's parts. On phones it renders a Sheet (Batch 3), so it depends on `sheet.json`, `tooltip.json`, `button.json` and `skeleton.json`.
- **Framed previews:** a static route, `src/app/preview/[name]/page.tsx`, renders one example as a whole page. `ComponentPreview` gets a `framed` prop that shows that route in an `iframe` on the Preview tab, with the usual Code tab. One list, `src/components/docs/framed-examples.ts`, names every framed example and its height; the route, the preview and the docs test all read it.

**Tech Stack:** Next.js 16.5 (Cache Components on), Tailwind CSS 4.3, Base UI 1.9.0, Lucide, Fumadocs 16, Vitest 4 with happy-dom.

**Spec:** `docs/superpowers/specs/2026-12-15-components-layer-2-design.md`: "Batch 4: navigation", "Per component" (Navigation Menu, Sidebar) and "Decided in Batch 4", which overrides the Sidebar line where they differ (three looks, the new `peek` mode, `SidebarPin`). Shadcn's example lists come from `https://ui.shadcn.com/docs/components/base/<name>.md`; each task names the examples to build.

**Branch:** `feat/spinner-icons-tooltip-arrow`, as the user asked ("in the same branch only"). It already holds the icon Spinners, the Tooltip arrow and the remembered install choice. Never push without asking.

## Global Constraints

- **Everything from Batches 1 to 3 still holds:**
  - shadcn tokens only (the `sidebar-*` tokens already exist in `globals.css`);
  - `data-slot` on every part;
  - `className` merged last through `cn`;
  - `@base-ui/react@1.9.0` and the utils URL in every `registry:ui` item;
  - `lucide-react` listed exactly when imported;
  - no em dash, en dash or ellipsis character;
  - Lucide icons only;
  - the Bloom focus ring on every focusable part;
  - 44px touch targets that don't overlap;
  - `hover:` only;
  - worst-case example content (long names, long emails, many rows);
  - `<img>` and `<a>`, not the Next.js versions;
  - no RTL examples;
  - no nested interactive elements;
  - docs page sections in order;
  - `requiredExamples` pinned;
  - the server-safe `className` rule.
- **Navigation Menu:**
  - the popup surface is `popupSurfaceClasses` (120ms fade in and out);
  - moving between panels animates the popup's size and the positioner's position over **200ms** `cubic-bezier(0.32, 0.72, 0, 1)`, with `data-instant:transition-none` (Base UI sets it on the first open);
  - links inside a panel use `popupItemClasses` spacing, with a title and a muted one-line description;
  - the trigger's chevron (`ChevronDown`) turns 180 degrees when open, 200ms;
  - no arrow by default; `NavigationMenu` takes `indicator` (default `false`) to render `NavigationMenuIndicator`, like the Tooltip's opt-in arrow;
  - reduced motion: no size, position or rotation transition.
- **Sidebar** (spec, "Decided in Batch 4"):
  - **CSS variables on the provider:** `--sidebar-width: 16rem`, `--sidebar-width-icon: 3rem`, `--sidebar-width-mobile: 18rem`, overridable through `style`.
  - **Timing:** width, position and margin `220ms cubic-bezier(0.32, 0.72, 0, 1)`; labels fade on the same timing; `motion-reduce:transition-none`.
  - **Looks:** `sidebar` flush with a 1px `sidebar-border` on its inner side; `inset` with `SidebarInset` as a card (8px margin, 12px corners, `sidebar-border` ring, faint shadow, surface `color-mix(in oklch, var(--background), var(--card) 75%)`, inner-side margin 0 while open); `floating` a card 8px from the edges with 12px corners, ring and faint shadow, a larger shadow while peeking.
  - **Modes:** `offcanvas` (default), `icon`, `peek`, `none`; any look with any mode. `peek` opens over the page after 120ms of pointer rest or at once on keyboard focus, closes 300ms after the pointer leaves, on Escape or an outside click, and stays open while a menu from it is open or focus is inside it. Touch screens never peek.
  - **Collapsed rows** are 32px squares; tooltips show on the far side only while collapsed; a sub-menu opened from the rail expands the sidebar first.
  - **Phones** (below 768px): a Sheet from the sidebar's side, `--sidebar-width-mobile` wide, title "Navigation" (screen-reader only), no close button.
  - **State:** Cmd+B (Ctrl+B off Apple platforms) toggles, ignored inside text fields; the provider writes `sidebar_state=true|false; path=/; max-age=604800` on every change and never reads it (the app reads it on the server and passes `defaultOpen`).
  - **Rows** 32px (44px on touch), header and footer buttons 48px, `SidebarRail` a 16px strip on fine pointers only with `tabIndex={-1}`.

## Review Focus

1. **The first paint matches the saved state:** a provider given `defaultOpen={false}` renders collapsed in its server HTML, with no client correction. Server-render test in Task 3: `renderToStaticMarkup` of a collapsed provider gives `data-state="collapsed"` on the sidebar.
2. **Cmd+B inside a text field types a "b"** instead of toggling the sidebar. DOM test in Task 3: a keydown with `metaKey` on an `<input>` leaves `open` unchanged, and on the body toggles it.
3. **Peek never traps the page:** after a menu inside a peeking sidebar closes and the pointer is elsewhere, Escape or a click outside closes the peek. DOM test in Task 3 with fake timers.
4. **Frames don't leak state between examples:** toggling the sidebar in one frame never changes another, and frames follow the site's theme when it changes. DOM test in Task 2: a `storage` event for the `theme` key updates the frame's `data-theme`; Task 6 checks two frames by hand.
5. **A Navigation Menu panel on a phone** fits the screen: a two-column panel becomes one column below 500px and the positioner keeps 8px from each edge. Class test in Task 1, checked at 375px in Task 6.

---

### Task 1: Navigation Menu

**Files:** Create `navigation-menu.tsx`, `navigation-menu.test.tsx`, `navigation-menu.dom.test.tsx`; examples `navigation-menu-demo` and `navigation-menu-link`; `content/docs/components/navigation-menu.mdx`; registry and index entries; `requiredExamples["navigation-menu"] = ["navigation-menu-demo", "navigation-menu-link"]`. Before the first commit, commit the spec update and this plan as `docs: Batch 4 plan and the Sidebar decision`.

**Interfaces:**
- Produces: `NavigationMenu({ indicator = false, ...Root.Props })` (renders Portal, Positioner with `sideOffset={8}` and `collisionPadding={8}`, Popup and Viewport itself, as shadcn's Base UI edition does), `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger` (appends the chevron in `NavigationMenu.Icon`), `NavigationMenuContent`, `NavigationMenuLink`, `NavigationMenuIndicator`, and `navigationMenuTriggerStyle(): string`.
- Examples:
  - `navigation-menu-demo`: shadcn's demo. "Getting started" with a featured card and three links; "Components" with six links in two columns (one column below 500px) including the long "Perception Design System: Tokens, Components and Docs"; a plain "Docs" link styled with `navigationMenuTriggerStyle()`; "Simple" with three title-only links; "With icon" with three links led by `CircleHelp`, `Circle`, `CircleCheck`.
  - `navigation-menu-link`: the Link Component pattern, `NavigationMenuLink render={<RouterLink href="..." />}` with a small local `RouterLink` built on `<a>`, and a note in the docs that a Next.js app passes its `Link` the same way.

- [ ] **Step 1: Failing tests:**
  - `"the popup has the shared popup look"` (`expectPopupLook` on the open popup, DOM);
  - `"moving between panels animates size and position over 200ms, instant on first open"` (classes on popup and positioner include `duration-200`, the curve, `data-instant:transition-none`);
  - `"the chevron turns when open and reduced motion stops it"`;
  - `"no indicator unless asked"` (DOM: no `[data-slot=navigation-menu-indicator]` by default, one with `indicator`);
  - `"Escape closes the panel and returns focus to its trigger"` (DOM);
  - `"two-column panels collapse to one below 500px"` (the demo's grid carries `max-[500px]:grid-cols-1`).
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/navigation-menu` - Expected: FAIL (no module).
- [ ] **Step 3: Implement** the parts, examples and page; wire up registry, index and `requiredExamples`.
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Navigation Menu, with docs`.

### Task 2: Framed previews

**Files:** Create `src/components/docs/framed-examples.ts`, `src/components/docs/framed-preview.tsx` (client), `src/app/preview/[name]/page.tsx`, `src/app/preview/[name]/frame-theme.tsx` (client), and `framed-preview.dom.test.tsx`. Modify `component-preview.tsx` and `docs-setup.test.ts`.

**Interfaces:**
- Produces:
  - `framedExamples: Record<string, number>` (example name to frame height in px; Task 4 fills it, this task seeds it with one entry, `"navigation-menu-demo": 420`, so the route has a param to build and the mechanism is tested on a real example);
  - `ComponentPreview({ name, framed })`: with `framed`, the Preview tab renders `<FramedPreview name height />`, an `iframe` at `/preview/<name>` with `loading="lazy"`, `title="<name> example"`, the stage's rounded corners, `height` from `framedExamples` and full width;
  - the route: `generateStaticParams()` returns every key of `framedExamples`; an unknown name calls `notFound()`; metadata sets `robots: { index: false }`; the page renders the example alone, full height, on `bg-background`, inside `FrameTheme`;
  - `FrameTheme`: listens for `storage` events on `THEME_STORAGE_KEY` and calls the same switch the site uses, so a frame follows the page's theme toggle.
- **Read first:** `node_modules/next/dist/docs/app/api-reference/functions/generate-static-params.md`, "With Cache Components": `dynamicParams` is not available, and the list must not be empty.

- [ ] **Step 1: Failing tests:**
  - `"a framed preview is a lazy iframe at the example's route, sized from the list"` (DOM);
  - `"a theme change in another tab or the parent page reaches the frame"` (DOM: dispatch a `StorageEvent` with key `theme`, new value `light`; `document.documentElement.dataset.theme` becomes `light`);
  - `"every framed preview in the docs is in framedExamples, and every entry is shown"` (`docs-setup.test.ts`: `<ComponentPreview name="x" framed />` across `content/docs` matches the list's keys exactly);
  - `"a framed example counts as shown"` (the `requiredExamples` check accepts `framed` previews).
- [ ] **Step 2: Run** `pnpm test src/components/docs src/app/docs-setup.test.ts` - Expected: FAIL.
- [ ] **Step 3: Implement.** Switch the Navigation Menu demo on its page to `framed`, so the docs show one real framed preview now.
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit`, then `pnpm build` and confirm `/preview/navigation-menu-demo` is prerendered (listed as static in the build output). Expected: PASS.
- [ ] **Step 5: Commit** `feat: framed previews for page-sized examples`.

### Task 3: Sidebar, the frame (provider, looks, collapse modes, phones)

**Files:** Create `sidebar.tsx`, `sidebar.test.tsx`, `sidebar.dom.test.tsx`. Registry entry `sidebar` (`registryDependencies`: utils, button, sheet, tooltip, skeleton).

**Interfaces:**
- Consumes: `Sheet`, `SheetContent`, `SheetTitle` (Batch 3), `Tooltip*`, `Button`.
- Produces:
  - `SidebarProvider({ defaultOpen = true, open, onOpenChange, style, className, children })`: owns `open` (controlled or not), `openMobile`, `peeking`, the Cmd+B listener and the cookie write; wraps children in a `div` with the width variables, `data-slot="sidebar-wrapper"`;
  - `useSidebar(): { state: "expanded" | "collapsed"; open: boolean; setOpen(open: boolean): void; openMobile: boolean; setOpenMobile(open: boolean): void; isMobile: boolean; peeking: boolean; toggleSidebar(): void }`, throwing outside a provider;
  - `Sidebar({ side = "left", variant = "sidebar", collapsible = "offcanvas" })`: on phones the Sheet; otherwise a gap element (animates width so the page moves) plus the fixed container, carrying `data-state`, `data-collapsible` (the mode while collapsed, empty while expanded), `data-variant`, `data-side`, `data-peeking`;
  - `SidebarTrigger` (ghost `icon-sm` Button, `PanelLeft`, `aria-label="Toggle sidebar"`, `aria-expanded`), `SidebarRail`, `SidebarInset` (`main`), `SidebarPin` (shows only for `collapsible="peek"` while expanded or peeking; `Pin` / `PinOff`, labels "Keep open" / "Unpin");
  - `useIsMobile()` lives in `sidebar.tsx` (768px, `useSyncExternalStore`, `false` on the server), not a separate hook item, so one file installs the whole component.

- [ ] **Step 1: Failing tests:**
  - `"a collapsed provider renders collapsed on the server"` (Review Focus 1);
  - `"Cmd+B toggles, but not inside a text field"` (Review Focus 2), and Ctrl+B does the same;
  - `"every change writes the sidebar_state cookie, and nothing reads it"`;
  - `"icon mode narrows to 3rem and offcanvas slides fully off"` (classes on the gap and container per `data-collapsible`);
  - `"each look has its surface"`: `sidebar` border on the inner side for both sides; `floating` and `inset` classes as in Global Constraints, including the `color-mix` surface on `SidebarInset`;
  - `"peek opens after 120ms of pointer rest, at once on focus, and closes 300ms after leaving"` (DOM, fake timers);
  - `"peek stays open while a menu inside is open, then Escape or an outside click closes it"` (Review Focus 3);
  - `"touch screens never peek"` (pointer events with `pointerType: "touch"` do nothing);
  - `"on phones it is a Sheet from its side titled Navigation"` (DOM with `matchMedia` stubbed to match `(max-width: 767px)`);
  - `"reduced motion stops width, position and fade transitions"`.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/sidebar` - Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Sidebar frame with three looks and four collapse modes`.

### Task 4: Sidebar parts, examples and docs

**Files:** Modify `sidebar.tsx` and its tests. Create the examples below, `content/docs/components/sidebar.mdx`, registry and index entries, `framedExamples` entries, and `requiredExamples.sidebar`.

**Interfaces:**
- Produces (shadcn's names and props): `SidebarHeader`, `SidebarFooter`, `SidebarContent` (scrolls; header and footer don't), `SidebarGroup`, `SidebarGroupLabel` (fades and collapses its height in icon modes), `SidebarGroupAction`, `SidebarGroupContent`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton({ isActive, size: "default" | "sm" | "lg", variant: "default" | "outline", tooltip?: string | TooltipContent props, render })`, `SidebarMenuAction({ showOnHover })` (always visible on touch), `SidebarMenuBadge` (`tabular-nums`), `SidebarMenuSub`, `SidebarMenuSubItem`, `SidebarMenuSubButton({ size: "sm" | "md", isActive, render })`, `SidebarMenuSkeleton({ showIcon })`.
- **Skeleton widths** come from `useId()` hashed into 50 to 90%, never `Math.random()`, so server and client agree.
- **Examples** (each framed; heights in `framedExamples`): `sidebar-demo` (640; the prototype's app: workspace switcher, Platform with a collapsible Projects sub-menu and a 12 badge, four projects with hover menus including "perception-labs-marketing-site-production", a footer user "Marcus Thorne-Okonkwo" with a long email, a 14-row deployments table; `collapsible="icon"`), `sidebar-usage`, `sidebar-controlled`, `sidebar-header`, `sidebar-footer`, `sidebar-content`, `sidebar-group` (including a collapsible group), `sidebar-menu`, `sidebar-menu-button`, `sidebar-menu-action`, `sidebar-menu-sub`, `sidebar-menu-badge`, `sidebar-menu-skeleton`, `sidebar-trigger`, `sidebar-rail`, `sidebar-inset`, plus `sidebar-floating` (`variant="floating" collapsible="peek"`, the Peek direction) and `sidebar-offcanvas` (`variant="sidebar" collapsible="offcanvas"`). Heights 480 unless the content needs more.
- **Docs page:** Installation; Usage (the provider in a Next.js layout reading `sidebar_state` with `cookies()` and passing `defaultOpen`, and the Cmd+B note); Composition; Examples (all framed); API reference for `SidebarProvider`, `Sidebar`, `SidebarMenuButton`, `useSidebar`; Accessibility.

- [ ] **Step 1: Failing tests:**
  - `"collapsed rows are 32px squares and their tooltips show only while collapsed"` (DOM);
  - `"opening a sub-menu from the rail expands the sidebar first"` (DOM);
  - `"menu actions show on hover with a fine pointer and always on touch"`;
  - `"skeleton widths match between server and client renders"`;
  - `"group labels, badges and actions leave in icon modes"`;
  - the `requiredExamples` entry for `sidebar` (all eighteen) and the `framedExamples` match from Task 2.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/ui/sidebar src/app/docs-setup.test.ts` - Expected: FAIL.
- [ ] **Step 3: Implement** the parts, examples and page.
- [ ] **Step 4: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Sidebar parts and docs, every example live`.

### Task 5: Polish pass

**Files:** whatever the pass finds.

- [ ] **Step 1: Browser pass,** both themes, at desktop and 375px:
  - Navigation Menu: open each panel, move between them (size and position glide), Escape, the one-column panel on a phone (Review Focus 5);
  - Sidebar page: frames load as they scroll near; toggling the theme on the page updates every loaded frame; collapsing one frame leaves the others (Review Focus 4); Cmd+B works only in the focused frame;
  - each look and mode in its frame: icon rail centered at 48px, offcanvas fully gone, peek over the page, inset card lifted in dark mode, the Sheet on a phone with 44px rows;
  - reduced motion: nothing slides or narrows with a transition;
  - the console is clean on fresh loads.
- [ ] **Step 2: Run** `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src`, `pnpm build` - Expected: PASS, every `/preview/*` route static.
- [ ] **Step 3: Commit** fixes as `fix: Batch 4 polish pass` (skip if none).
