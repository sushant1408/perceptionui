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
