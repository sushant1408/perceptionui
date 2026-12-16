# Theme Switcher and dark mode guides Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A controlled Theme Switcher component in three animated styles, an own small `theme-provider`, a Dark mode docs section with five framework guides, and System support on perceptionui.dev using the new switcher.

**Architecture:** `theme-switcher` is a registry UI component that only renders a value and reports changes; before the value is known it reads the `.dark` class through CSS. `theme-provider` is a registry item (provider, hook, and no-flash script string) for frameworks without a usual library. The guides wire next-themes (Next.js), remix-themes (React Router), our provider (Vite, TanStack Start) and an inline script plus island (Astro) to the switcher. The site keeps its own theme code, extended with a stored `"system"` choice.

**Tech Stack:** Next.js 16.5.1, React 19.3, Tailwind v4.3, `@base-ui/react@1.9.0`, lucide-react, Fumadocs, Vitest 4 (happy-dom for DOM tests), shadcn registry. Guides pin `next-themes@0.4.6` and `remix-themes@2.0.4`.

**Spec:** `docs/superpowers/specs/2026-12-16-theme-switcher-design.md` (approved, with the "Decided in the motion round" section).

## Global Constraints

- No em dash, en dash, ellipsis character or curly quotes anywhere (the punctuation test enforces it); `&apos;` and `&quot;` in JSX and MDX text.
- Icons are Lucide only: `Monitor` (System), `Sun` (Light), `Moon` (Dark), `Palette` (any other theme name), `ChevronDown` where a menu trigger needs one. No ASCII glyphs as icons.
- Motion (Glide): highlight slide **260ms**, icon swap **200ms**, both `cubic-bezier(0.32, 0.72, 0, 1)`; leaving icon `opacity-0 scale-50 -rotate-90 blur-[2px]`; reduced motion: `motion-reduce:transition-none` and no slide.
- Switch look: icons only, no labels. The Tabs look exactly: track `rounded-full bg-muted p-[3px]` with no ring; thumb `rounded-full bg-background shadow-[0_1px_2px_oklch(0_0_0/0.08),0_0_0_1px_oklch(0_0_0/0.04)] dark:bg-foreground/10 dark:shadow-none dark:ring-1 dark:ring-foreground/10`; the thumb moves with `translate` and `width`, never `left`/`right`.
- The switcher never reads or writes storage, cookies or `<html>` itself.
- Touch targets: 44px on `pointer-coarse`, like the rest of the library.
- Registry: Base UI pinned `@1.9.0` where imported; every item depends on `https://perceptionui.dev/r/utils.json`; examples are one default-exported file importing their component (registry.test enforces).
- Guides pin `next-themes@0.4.6` and `remix-themes@2.0.4` exactly.
- Site: first-time visitors get **dark**; stored `"system"` follows the OS, including OS changes mid-visit.

## Review Focus

1. **Server render with `value` undefined**: the switcher's HTML must not depend on client state; `switch` highlights Light or Dark and `menu`/`cycle` show Sun or Moon purely from `dark:` classes, and the first client render matches (no hydration warning). Test in Task 1.
2. **`value` not in `themes`** (for example `"system"` with `themes={["light","dark"]}`): `switch` shows nothing pressed, `cycle` moves to the first theme, `menu` shows no radio checked. Test in Task 1.
3. **Pressing the already pressed item** in `switch` must not deselect it or call `onValueChange` (Base UI Toggle Group would otherwise report `[]`). Test in Task 1.
4. **Site on System when the OS changes** mid-visit, and another tab changing the choice: the page follows both, and storage that throws still lets the choice apply for the page view. Test in Task 5.
5. **Each guide has no wrong-theme first paint** with a stored theme opposite the OS, after a hard reload. Checked by hand in Task 4's throwaway apps; the result of each check goes in the ledger.

---

### Task 1: Theme Switcher component

**Files:**
- Create: `src/registry/perception/ui/theme-switcher.tsx`
- Test: `src/registry/perception/ui/theme-switcher.dom.test.tsx`, `src/registry/perception/ui/theme-switcher.test.tsx` (server render)

**Interfaces:**
- Produces:
  ```ts
  export interface ThemeSwitcherOwnProps {
    value: string | undefined;
    onValueChange: (theme: string, event: Event | undefined) => void;
    variant?: "switch" | "menu" | "cycle";      // default "switch"
    themes?: string[];                          // default ["system", "light", "dark"]
    resolvedTheme?: "light" | "dark";
    size?: "sm" | "default";                    // 28px / 32px tall
    disabled?: boolean;
    "aria-label"?: string;                      // default "Theme"
    className?: string;
  }
  export function ThemeSwitcher(props: ThemeSwitcherOwnProps): JSX.Element;
  ```
  Each `switch` item carries `data-theme-option={name}`; the `menu` trigger and `cycle` button carry `data-slot="theme-switcher-trigger"`. Root `data-slot="theme-switcher"`, `data-variant`.

- [ ] **Step 1: Write the failing tests**

  DOM tests (happy-dom, `IS_REACT_ACT_ENVIRONMENT`):
  - `switch` renders a group named "Theme" with three icon-only items named "System", "Light", "Dark" (no visible text); `value="dark"` presses Dark only.
  - the `switch` track has `rounded-full bg-muted p-[3px]` and no ring class; the thumb has `rounded-full bg-background` and `dark:bg-foreground/10`.
  - clicking Light calls `onValueChange("light", event)` once; clicking the pressed Dark calls nothing and Dark stays pressed.
  - `cycle` with `value="system"` is named "Theme: System. Switch to Light."; a click calls `onValueChange("light", ...)`; it shows the Monitor icon as the visible one (the stacked icon for "system" has no `opacity-0` class) even with `resolvedTheme="dark"`.
  - `cycle` with `value="system"` and `themes={["light","dark"]}` calls `onValueChange("light", ...)` (first theme).
  - `menu` trigger is named "Theme: Dark"; opening it shows radio items Light, Dark, System with Dark checked; choosing System calls `onValueChange("system", ...)`; with `value="system", resolvedTheme="light"` the trigger's visible icon is the Sun.
  - `themes={["light","dark","ocean"]}` renders an "Ocean" item with the Palette icon.
  - every stacked icon and the thumb have `motion-reduce:transition-none`; the thumb style uses `translate` and `width`, not `left`.

  Server-render test (`renderToStaticMarkup`, `value={undefined}`):
  - `switch`: no item has `aria-checked="true"`/`data-pressed`; the Light item carries `not-dark:` pressed-look classes and the Dark item `dark:` ones (assert the class names `not-dark:text-foreground` and `dark:text-foreground` on the respective items), and the thumb carries `data-unknown`.
  - `cycle` and `menu`: the Sun icon wrapper has `dark:opacity-0` and the Moon wrapper `not-dark:opacity-0`.

- [ ] **Step 2: Run to verify they fail**
  Run: `pnpm test src/registry/perception/ui/theme-switcher`
  Expected: FAIL, cannot resolve `./theme-switcher`.

- [ ] **Step 3: Implement `ThemeSwitcher` in `src/registry/perception/ui/theme-switcher.tsx`**
  - `switch`: the registry `ToggleGroup`/`ToggleGroupItem` with the pill styling from Global Constraints and `value={value ? [value] : []}`; `onValueChange(next, details)` calls `onValueChange(next[0], details.event)` only when `next[0]` exists and differs. Thumb: an absolutely positioned span measured from the pressed item in `useLayoutEffect` (`translate` x and `width`), hidden until measured; no transition on the first measurement after `value` goes from undefined to defined (set a `data-settled` flag on the next frame).
  - Unknown value: the thumb stays hidden (`data-unknown`), and the Light and Dark items themselves take the pressed look through `not-dark:` and `dark:` classes, so the right one looks pressed with no state.
  - `menu`: registry `DropdownMenu`, trigger `Button variant="ghost" size={size === "sm" ? "icon-sm" : "icon"}` with the icon stack; content `align="end"` with `DropdownMenuRadioGroup` items Light, Dark, System order taken from `themes` reordered so `system` is last; `closeOnClick`.
  - `cycle`: `Button variant="ghost"` icon size; icon stack shows `value` (not `resolvedTheme`); `aria-label` as in the test.
  - Icon stack: all icons for `themes` mounted in one `inline-grid` cell; the visible one is `value` (cycle) or `resolvedTheme ?? value` (menu); unknown value: Sun with `dark:opacity-0 ...`, Moon with `not-dark:opacity-0 ...`, others hidden.
  - Labels: capitalize the first letter of the theme name; known names use "System", "Light", "Dark".

- [ ] **Step 4: Run to verify they pass**
  Run: `pnpm test src/registry/perception/ui/theme-switcher`
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git add src/registry/perception/ui/theme-switcher* && git commit -m "feat: Theme Switcher component in switch, menu and cycle styles"`

### Task 2: Theme Switcher registry entry, docs page, examples, panel, sketch

**Files:**
- Modify: `registry.json`, `src/components/docs/registry-index.tsx`, `src/components/docs/customize/controls-index.ts`, `src/lib/families.ts` (Inputs), `src/components/site/sketches.tsx`, `content/docs/components/meta.json` (after `textarea`, alphabetical: `theme-switcher` before `toggle`)
- Create: `content/docs/components/theme-switcher.mdx`, `src/components/docs/customize/theme-switcher.controls.tsx`, examples `theme-switcher-demo`, `theme-switcher-menu`, `theme-switcher-cycle`, `theme-switcher-two-themes`, `theme-switcher-sizes`, `theme-switcher-custom` (each holds its own `useState`, applies nothing to the page)

**Interfaces:**
- Consumes: `ThemeSwitcher`, `ThemeSwitcherOwnProps` from Task 1.

- [ ] **Step 1: Run the registry and catalog tests to see them fail after adding the page to `meta.json` and `families.ts` first**
  Run: `pnpm test src/registry/registry.test src/components/site/catalog-grid src/app/docs-setup`
  Expected: FAIL (no sketch for `theme-switcher`, missing registry item or examples).
- [ ] **Step 2: Add the registry item** (`dependencies: ["@base-ui/react@1.9.0", "lucide-react"]`, `registryDependencies`: utils, button, toggle-group, dropdown-menu), the six examples (each depending on `theme-switcher.json`), the index entries, the sketch (a small three-icon pill whose middle thumb is `hl`), and the Customize panel (Variant select: switch, menu, cycle; Size select: default, sm; code edits set `variant`/`size` on `ThemeSwitcher` unless default).
- [ ] **Step 3: Write the docs page**: demo with panel, Installation (CLI and Manual), Usage (the controlled shape), Composition (`ThemeSwitcher`, one part), Examples (Menu, Cycle, Two themes, Sizes, Custom themes), "Connecting it" pointing to `/docs/dark-mode`, API reference (`<PropsTable path=... name="ThemeSwitcherOwnProps" />`), Accessibility (keys for the group and the menu; names; reduced motion; why it renders right before hydration).
- [ ] **Step 4: Run** `pnpm test src/registry src/components src/app` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: Theme Switcher docs, examples and Customize panel`.

### Task 3: `theme-provider` registry item

**Files:**
- Create: `src/registry/perception/lib/theme-provider.tsx`, `src/registry/perception/lib/theme-provider.dom.test.tsx`
- Modify: `registry.json` (type `registry:lib`, no Base UI)

**Interfaces:**
- Produces:
  ```ts
  export type ThemeProviderProps = { children: ReactNode; defaultTheme?: string; storageKey?: string; themes?: string[]; enableSystem?: boolean; disableTransitionOnChange?: boolean };
  export function ThemeProvider(props: ThemeProviderProps): JSX.Element;
  export function useTheme(): { theme: string | undefined; resolvedTheme: "light" | "dark" | undefined; setTheme: (theme: string) => void; themes: string[] };
  export function themeScript(storageKey?: string, defaultTheme?: string): string;
  ```
  Defaults: `defaultTheme "system"`, `storageKey "theme"`, `themes ["light","dark"]`, `enableSystem true`.

- [ ] **Step 1: Write failing tests**: stored "dark" puts `.dark` on `<html>` and `color-scheme: dark`; stored nothing with matchMedia dark resolves dark and `theme` is "system"; a matchMedia `change` event while on System flips the class; `setTheme("light")` writes storage and removes `.dark`; a `storage` event with key "theme" updates `theme`; `localStorage.setItem` throwing still applies the class; `useTheme` outside the provider throws "useTheme must be used inside ThemeProvider"; `themeScript()` run with `new Function` on a stub document applies the same class as the provider for stored "light", "dark", "system", null and a junk value; `disableTransitionOnChange` adds and later removes a style element that sets `transition: none !important`.
- [ ] **Step 2: Run** `pnpm test src/registry/perception/lib/theme-provider` - Expected: FAIL, cannot resolve.
- [ ] **Step 3: Implement** with `useSyncExternalStore` over storage plus matchMedia; `theme` is `undefined` on the server snapshot.
- [ ] **Step 4: Run** the same - Expected: PASS. Then `pnpm test src/registry/registry.test` - Expected: PASS.
- [ ] **Step 5: Commit** `feat: theme-provider registry item for frameworks without a theme library`.

### Task 4: Dark mode docs section

**Files:**
- Create: `content/docs/dark-mode/meta.json` (`{"title":"Dark mode","pages":["index","next","react-router","vite","tanstack-start","astro"]}`), `index.mdx`, `next.mdx`, `react-router.mdx`, `vite.mdx`, `tanstack-start.mdx`, `astro.mdx`
- Modify: `content/docs/meta.json` to `["index","installation","dark-mode","components","utilities"]`; `src/app/docs-setup.test.ts` line 114 expectation to match; add a docs-setup assertion for the dark-mode meta.

**Interfaces:**
- Consumes: `ThemeSwitcher` (Task 1), `ThemeProvider`, `useTheme`, `themeScript` (Task 3).

- [ ] **Step 1: Update the docs-setup expectations** (new top-level order; dark-mode meta exactly as above; every guide page has a title and description) and run `pnpm test src/app/docs-setup` - Expected: FAIL.
- [ ] **Step 2: Write the pages.** Each guide: install (pinned), provider file, root mount, no-flash setup, a `ModeSwitcher` component that maps the library to `ThemeSwitcher` props, and a "Check it" note. Mappings:
  - Next.js: `const { theme, resolvedTheme, setTheme } = useTheme()` from next-themes; `<ThemeSwitcher value={theme} resolvedTheme={resolvedTheme as "light" | "dark"} onValueChange={setTheme} />`; root `<html suppressHydrationWarning>`, provider `attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange`.
  - React Router: remix-themes; `const [theme, setTheme, { definedBy }] = useTheme()`; `value={definedBy === "SYSTEM" ? "system" : (theme ?? undefined)}`, `onValueChange={(t) => setTheme(t === "system" ? null : (t as Theme))}`; cookie session, `action.set-theme.ts`, `PreventFlashOnWrongTheme ssrTheme={Boolean(data.theme)}`, `<html className={clsx(theme)}>`.
  - Vite: `theme-provider` + `<script>` in `index.html` built from `themeScript()` output.
  - TanStack Start: `theme-provider` + `ScriptOnce` with `themeScript()`; `<html suppressHydrationWarning>`.
  - Astro: `<script is:inline>` from `themeScript()` output in the layout head; a React island using `theme-provider` with `client:load`.
- [ ] **Step 3: Run** `pnpm test src/app/docs-setup src/punctuation` (and the full suite) - Expected: PASS.
- [ ] **Step 4: Check each guide in a throwaway app** outside the repo (scratchpad): scaffold, follow the page exactly, run, store the theme opposite the OS, hard reload, confirm no wrong-theme first frame (record a screenshot of the first frame or a `performance`-timed check). Fix any page whose app flashes. Ledger one line per guide with the result.
- [ ] **Step 5: Commit** `docs: Dark mode section with Next.js, React Router, Vite, TanStack Start and Astro guides`.

### Task 5: Site gains System and uses the Theme Switcher

**Files:**
- Modify: `src/brand/theme.ts` (+ test), `src/components/site/reveal.ts`, `src/app/layout.tsx`, `src/app/preview/[name]/frame-theme.tsx`, `src/components/site/site-header.tsx` (menu), `src/lib/layout.shared.tsx` (cycle), `src/components/site/site-footer.tsx` and `src/components/home/color-lab.tsx` (switch)
- Delete: `src/components/site/theme-switch.tsx`, `src/components/brand/theme-toggle.tsx` and its test (their behavior moves to the switcher)
- Create: `src/components/site/site-theme-switcher.tsx` (the site's adapter), `src/components/site/theme-follow.tsx` (OS follower, mounted once in the root layout)

**Interfaces:**
- Produces in `src/brand/theme.ts`:
  ```ts
  export type Theme = "dark" | "light";
  export type ThemeChoice = "system" | Theme;
  export function resolveChoice(stored: string | null): ThemeChoice; // missing or junk -> "dark"
  export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): Theme;
  export const themeScript: string; // handles "system" via matchMedia
  export function applyChoice(choice: ThemeChoice): void; // shows and stores
  ```
- Produces in `reveal.ts`: `useThemeChoice(): ThemeChoice | undefined` (server `undefined`), `revealChoice(next: ThemeChoice, origin: HTMLElement, event: PointerLike | null)`. `useTheme()` stays (resolved theme).
- `SiteThemeSwitcher({ variant }: { variant: "switch" | "menu" | "cycle" })` wires `useThemeChoice`, `useTheme` and `revealChoice` to `ThemeSwitcher`, origin = the element under `data-theme-option` or the trigger.

- [ ] **Step 1: Write failing tests**: `resolveChoice` table (null to dark, "system", "light", "dark", junk to dark); `themeScript` with stored "system" and a dark/light matchMedia stub sets the right class and `data-theme`; `ThemeFollow` flips the page when matchMedia changes while the choice is "system" and not when it is "light"; a storage event updates `useThemeChoice`; `applyChoice` survives a throwing `setItem`; site header, docs header and footer render a `[data-slot=theme-switcher]` of the right variant (update the existing header and footer tests).
- [ ] **Step 2: Run** `pnpm test src/brand src/components/site src/lib` - Expected: FAIL.
- [ ] **Step 3: Implement** the theme helpers, `ThemeFollow`, `SiteThemeSwitcher`; replace the old controls; `FrameTheme` follows choices via `resolveChoice` and matchMedia.
- [ ] **Step 4: Run** the full suite - Expected: PASS.
- [ ] **Step 5: Commit** `feat: the site gains a System theme and uses the Theme Switcher`.

### Task 6: Polish pass and build

- [ ] In the browser, both themes, 375px and desktop, reduced motion on and off: the switch thumb slides 260ms and never jumps on load; menu and cycle icons swap 200ms; the reveal still grows from the control; a hard reload on System with a light OS shows light from the first frame; no console errors.
- [ ] Run `pnpm exec tsc --noEmit`, `pnpm exec eslint .`, `pnpm test`, `pnpm build` - Expected: all clean, build exit 0.
- [ ] Commit any polish fixes `fix: Theme Switcher polish pass`.
