# Theme Switcher and dark mode guides: design

Status: **approved by the user on 2026-12-16.**

## Why

People who install PerceptionUI need two things to give their app light, dark and system themes:
a control to pick the theme, and the wiring that remembers the choice and applies it before the
page paints. The wiring differs by framework (server rendering, where scripts go, cookies or
storage); the control does not. So the control is a "dumb" component that only shows a choice and
reports changes, and the framework-specific logic lives in a guide per framework.

The user also asked, earlier: animate the switch and the toggles properly, make the single button's
icons animate smoothly, include System, and use the switch style on the home page.

## Goals

1. A **Theme Switcher** registry component with three styles, all animated, that stores nothing.
2. A **Dark mode** docs section: an overview plus one page per framework, each showing the
   provider, the no-flash setup, and how to drive the Theme Switcher.
3. The perceptionui.dev site itself gains System and uses the new switcher.

## Non-goals

- More than three themes in the guides (custom named themes work with `themes`, but no guide covers them).
- Per-component dark styles: the components already style `dark:` from the `.dark` class.
- A theme editor or color customizer.

## Anti-goals

- The switcher must never read or write storage, cookies or the DOM theme itself. If it did, it
  would fight next-themes and remix-themes.
- No flash of the wrong theme on load in any guide (Astro and Vite included: shadcn's Vite guide
  flashes; ours must not).
- No hydration mismatch warnings from the switcher when the theme is unknown on the server.

## Approaches considered

- **A. Our own provider in every framework.** One API everywhere, no dependencies.
- **B. Each framework's usual library where it has one, our own provider elsewhere (chosen by the
  user).** next-themes on Next.js, remix-themes on React Router, our own small provider on Vite
  and TanStack Start, an inline script plus the switcher on Astro. Familiar to shadcn users;
  setups differ per page, which the guides absorb.
- **C. Switcher only, guides link out.** Rejected: leaves the hard part (no flash) to the reader.

## The Theme Switcher (registry: `theme-switcher`)

Controlled only:

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `string \| undefined` | (required) | The chosen theme. `undefined` means not known yet (server render, before mount). See "Before the theme is known" below. |
| `onValueChange` | `(theme: string, event: Event \| undefined) => void` | (required) | The event lets a caller animate from the pointer, as the site's circular reveal does. |
| `variant` | `"switch" \| "menu" \| "cycle"` | `"switch"` | See below. |
| `themes` | `string[]` | `["system", "light", "dark"]` | Order shown and cycled. Drop `"system"` for two-way. Unknown names show their name and a Palette icon. |
| `resolvedTheme` | `"light" \| "dark" \| undefined` | | When `value` is `"system"`, which one that currently is. `menu` uses it so its trigger shows a sun or moon, not a monitor. |
| `size` | `"sm" \| "default"` | `"default"` | 28px or 32px tall, 44px targets on touch like the rest of the library. |
| plus | | | `className`, `aria-label` (default "Theme"), `disabled`. |

Styles:

- **switch**: a row of icon buttons (Monitor, Sun, Moon), icons only, one pressed, built on Toggle Group
  semantics (a single-choice group; arrow keys move, each item named "System", "Light", "Dark").
  A highlight slides under the pressed item.
- **menu**: an icon button that opens a Dropdown Menu with Light, Dark and System as radio items,
  each with its icon. The trigger's icon is the resolved theme's.
- **cycle**: one icon button. Each press moves to the next theme in `themes`. It shows the
  *chosen* theme's icon (a monitor for System), not the resolved one, so every press visibly
  changes the button even when the page's colors don't (System to Dark on a dark OS). Its
  accessible name says the current theme and what pressing does ("Theme: System. Switch to Light.").
  System stays in the cycle by default, as the user asked.

Before the theme is known (`value` undefined, during the server render and until hydration):

- Every framework in the guides sets the `.dark` class on `<html>` before paint, so the switcher
  reads that with CSS: `switch` highlights Light or Dark, `menu` and `cycle` show the sun or moon,
  all from `dark:` styles, with no state. The server HTML is therefore already right and matches
  the first client render; a visitor on System sees Light or Dark highlighted for the moment before
  hydration, then System. This is the site's current ThemeToggle technique, moved into the component.
- No motion plays on that first change from unknown to known: the highlight appears in place.

Motion: a prototype round runs after this doc is approved and before the plan, as for the Color
Picker. It settles the values below with sliders, plus the highlight's shape and inset, and the
results are written back into this doc:

- switch: the highlight slides between items (transform only), around 250ms on the house ease
  `cubic-bezier(0.32, 0.72, 0, 1)`.
- menu and cycle: icons cross-fade with the Copy Button's swap (both mounted, opacity, scale and
  blur), with a quarter-turn rotation for the sun and moon.
- Reduced motion: no slide or rotation; the swap is instant.

## The Dark mode docs section

New top-level docs section `content/docs/dark-mode/`, placed after Installation in the sidebar:

- **Overview** (`/docs/dark-mode`): what's needed (a `.dark` class on `<html>`, set before paint),
  how the switcher is driven, and a card per framework.
- **Next.js** (`/docs/dark-mode/next`): next-themes. A `ThemeProvider` wrapper file,
  `<html suppressHydrationWarning>`, `attribute="class" defaultTheme="system" enableSystem
  disableTransitionOnChange`, and a `ModeSwitcher` client component that passes next-themes'
  `theme`, `resolvedTheme` and `setTheme` to the Theme Switcher.
- **React Router** (`/docs/dark-mode/react-router`, framework mode, formerly Remix): remix-themes
  with a cookie session, the `set-theme` action route, `PreventFlashOnWrongTheme`, and the switcher.
  remix-themes has no "system" in its `Theme` enum; the guide uses `themes={["light", "dark"]}`
  or remix-themes' own null-for-system convention, whichever the library supports at the pinned version.
- **Vite** (`/docs/dark-mode/vite`): our own `theme-provider` (registry item) plus an inline
  script in `index.html` for no flash.
- **TanStack Start** (`/docs/dark-mode/tanstack-start`): the same `theme-provider`, with the
  no-flash script rendered through TanStack's `ScriptOnce`.
- **Astro** (`/docs/dark-mode/astro`): an inline script in the layout head and the switcher as a
  React island; the island reads and writes the same storage key and class as the script.

Every guide pins its library to an exact version, as the registry already does.

How "no flash" is checked: for each guide, a throwaway app is scaffolded outside the repo, the
guide's steps are followed exactly, and the first paint is checked in a browser with a stored
theme that differs from the OS (light stored on a dark OS and the reverse), with a hard reload. The
apps are not kept in the repo; the guides' code blocks are what ships.

## Our provider (registry: `theme-provider`)

For Vite and TanStack Start. Modeled on next-themes' API so the guides read alike:

- `ThemeProvider` props: `defaultTheme` (`"system"`), `storageKey` (`"theme"`),
  `themes` (`["light", "dark"]`), `enableSystem` (`true`), `disableTransitionOnChange` (`false`).
- `useTheme()` returns `{ theme, resolvedTheme, setTheme, themes }`; throws outside the provider.
- Applies the resolved theme as the `.dark` class on `<html>` and sets `color-scheme`.
- Follows the OS while on System (listens to `prefers-color-scheme` changes).
- Syncs across tabs through the `storage` event.
- Survives storage that throws (private modes): the choice lasts for the page view.
- `themeScript(storageKey, defaultTheme)` returns the inline script string the guides place before paint.

## The site (perceptionui.dev)

- Gains a System option. Default stays **dark** for first-time visitors (brand decision), System is
  opt-in.
- The site keeps its own theme code (it predates this and owns the circular reveal and the
  `data-theme` attribute Fumadocs relies on); it is not migrated to next-themes. The Next.js guide is
  for users, not a description of this site.
- Home page and footer: the `switch` style. Docs header: the `cycle` style. The site header: the
  `menu` style. Each still grows the new theme as a circle from where it was picked; a keyboard
  choice grows it from the control's center.

## Left to the builder

- Exact motion values (prototype round decides them with the user).
- File layout inside the registry, example names, sketch for the gallery, Customize panel options.
- Wording of the guides beyond what's fixed above.

## Decided in the motion round (2026-12-16, from /proto/theme)

**Glide.**

- **switch:** icons only, no labels (the user, after the round: "there is no need for icon and text
  variant"). It takes the Tabs look, because the prototype's thumb ring sat too close to the track's
  ring: track `rounded-full bg-muted p-[3px]` with no ring of its own; thumb `rounded-full bg-background
  shadow-[0_1px_2px_oklch(0_0_0/0.08),0_0_0_1px_oklch(0_0_0/0.04)]`, in dark `bg-foreground/10`
  with a `ring-1 ring-foreground/10` and no shadow, the Tabs indicator colors, fully rounded (the user asked for the pill shape of their original screenshot). It slides between items in **260ms** on
  `cubic-bezier(0.32, 0.72, 0, 1)`, moving with `transform` (the prototype animated left and right;
  the component uses translate and width so it composites). Pressed item text is `foreground`,
  others `muted-foreground`.
- **menu and cycle icons:** all icons stay mounted and stack; the leaving one goes to opacity 0,
  `scale(0.5) rotate(-90deg)` and `blur(2px)`, the arriving one comes back to none, in **200ms** on
  the same ease. The Copy Button's swap, plus the quarter turn.
- **Reduced motion:** no slide, no scale, rotation or blur; changes are instant.

Rejected:

- **Horizon:** the sun set downward as the moon rose, and the highlight stretched with its leading
  edge first. Playful, but the stretch was the loudest motion of the three for a control people use
  often.
- **Eclipse:** one custom sun that turned into a moon (rays spinning away, a disc cutting the
  crescent) and a springy highlight. The most crafted, but the slowest (420ms) and it needed a custom
  icon instead of Lucide's Sun and Moon.
