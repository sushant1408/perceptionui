# Home page: Chapters

Status: **decided by the user on 2026-12-16**, from two prototype rounds at `/proto/landing`.

## Why

The first home page listed things and never told a story. The user wants a page where every scroll has
something to say and each interaction builds on the one before, so visitors stop and try the components.
It must be full length, with a proper footer.

## Decision: Chapters

A long page told in six numbered chapters, each one something to touch, then a wordmark footer.

- **Hero:** the headline "Components that refuse to be boring." set at `clamp(3.25rem, 11vw, 9.5rem)`, in
  three lines. As the hero scrolls away its lines slide apart, one to one with the scroll: -14vw, +10vw,
  -6vw at the moment it has fully left. The count badge, the lead, Browse components and Get started, and
  five accent swatches ("Pick a color. The whole page follows."). A chapter index links to each chapter.
- **01 Detail:** four plates on a dotted ground: the 44px target around a switch, the focus bloom, press
  and hold, nested corners (16 - 6 = 10px).
- **02 Motion:** a dialog opening drawn frame by frame. A slider scrubs it along
  `cubic-bezier(0.32, 0.72, 0, 1)` over 380ms, with the curve and a dot beside it; Play runs it; the real
  Dialog sits next to it.
- **03 Color:** accent, theme and corner radius (0 to 14px, default 8px) restyle a set of real Cards, and
  the current tokens can be copied.
- **04 Access:** a form, and beside it what a screen reader announces for whatever has focus.
- **05 Install:** init, add, and a usage snippet, each with a copy button.
- **06 Collection:** every component by family, names set large; pointing at or focusing one shows its
  description in a bar that sticks to the bottom.
- **Closing:** "Refuse boring." with Get started and Browse components.
- **Footer, site-wide:** logo and blurb, then Product, Popular and Project columns, then "perceptionui"
  set as wide as the page. Letters near the pointer lift up to 28px and take the accent, falling off with
  distance (`exp(-d^2)`), easing over 200ms. A bottom bar has the copyright and a Light and Dark switch.
  On the home page the footer also holds the accent swatches.

### Shared ingredient: the reveal

Changing the accent or the theme happens behind a circle that grows from where the visitor clicked (from
the control's center when they used the keyboard): a view transition whose new snapshot is clipped by a
circle growing over 800ms with `cubic-bezier(0.32, 0.72, 0, 1)`. Without view transitions, or with
reduced motion, the change is instant. The header's theme button does the same on every page.

The accent is not remembered; every visit starts in Acid. The theme is remembered as before.

## Rejected

- **Round 1, Unfold** (the logo's layers separating into a component): too short, the story ended at the
  hero.
- **Round 1, Playground** (a live theming sandbox as the hero): the reveal animation was the keeper; the
  page itself ended quickly and had no real footer.
- **Round 1, Lens** (a boring page seen through a lens that restyles it): a single trick, short page.
- **Round 2, Collection** (a tilted wall of live components that flattens, then six families of demos and
  a directory footer): impressed by volume, told no story.
- **Round 2, Assembly** (a dashboard that builds itself as you scroll, then a FAQ and a command-builder
  footer): one strong moment, but it pins the page for several screens.

## Additions after comparing Aceternity, React Bits and 21st.dev (2026-12-16)

The user reviewed those three sites against Chapters, kept Chapters, and picked three additions. Rejected
from the same comparison: scroll-triggered fade-ins, auto-advancing carousels, 3D globes, and
testimonials, sponsors or "used by" logos (none exist yet). An agent-install tab set in the Install
chapter was offered and not picked.

1. **Hero depth grid.** A faint grid of small two-layer tiles fills the hero behind the text, drawn on
   one canvas. Under a mouse pointer the tiles near it pull apart into the logo's proportions: the front
   layer slides down-left, the accent back layer up-right, by up to 0.44 of the tile (the logo's 22 of 50).
   - Cell 28px, tile 8px, corner 2px; reach is a Gaussian with radius 120px.
   - Each tile eases toward its target every frame (factor 0.18); drawing stops once everything settles.
   - At rest only the front layer shows, at 12% of the muted text color; at full lift it reaches 55% and
     the back layer 95%, with the back layer's opacity following the lift.
   - Colors come from the page's tokens, so the accent swatches and theme reveal recolor it.
   - Touch pointers and reduced motion get the still grid. It is `aria-hidden` and takes no clicks.
2. **"See them move."** A seventh chapter, between Install and Collection, of six live tiles:
   - Played by you: Tabs with labels on the active tab, Carousel, Tree View. (Not Dialog: the Motion
     chapter already opens the real one.)
   - Ambient, paused until you point at the tile or press its Play button: Marquee, Spinners, Skeleton Wave.
     Paused means `animation-play-state: paused`, so they hold their pose. The Play button is a toggle
     with `aria-pressed` and a 44px touch target. Marquee's own hover pause is off inside the tile.
   - Each tile names its component and links to its docs page.
3. **"Before you install."** An FAQ after Collection, before the closing, using the Accordion. It is not
   numbered and not in the chapter nav. Answers stay within what the docs say: MIT license, React 19 and
   Tailwind v4 with a shadcn-style theme, the shadcn CLI and the `perceptionui` package, agents running the
   same command and Copy page, Base UI accessibility and reduced motion, OKLCH tokens in light and dark.
