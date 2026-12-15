# Skeleton variants: pulse, wave, shimmer

Status: **approved by the user on 2026-12-15.**

## Intent

The user asked: "can we add more animation styles to skeletons? let's /emil-prototype this first". In the prototype round (`/proto/skeletons`, a project dashboard loading with 88 bones), they picked three of five: "pulse, wave and shimmer". They flagged that the shimmer's dark-theme values were "almost non visible" in light mode; light mode now has its own strength (below). Then: "fix the pulse and wave as well. shimmer looks good". Both were too faint in both themes, and a skeleton inside a Card didn't show at all in dark mode; both are fixed (below).

## Goals, non-goals, anti-goals

- Goals: `Skeleton` gets a `variant` of `pulse` (today's look, still the default), `wave` or `shimmer`; a whole loading screen can share one variant; each looks equally strong in dark and light.
- Non-goals: Glint and Tint (rejected, below); skeletons that animate a size or position; a progress-aware skeleton.
- Anti-goals: motion under reduced motion; any change to an existing `<Skeleton />` beyond the two fixes below, which the user asked for.

## Decided from the prototype (2026-12-15)

| Variant | Motion | Values |
| --- | --- | --- |
| pulse | Every bone breathes toward the text color and back | 2s cycle, `cubic-bezier(0.4, 0, 0.6, 1)`, peak 7% of the text color over the bone in both themes |
| wave | The same breath, each bone lagging the one before it in reading order | 1.8s cycle, 40ms per bone, same curve and 7% peak; every bone starts mid-cycle, so the page ripples from the first frame |
| shimmer | One soft band sweeps left to right across the whole page, crossing every bone at the same speed | 1.8s per sweep, 420px band, same curve. Dark: the text color at 7% over the bone. Light: white at 60% |

### Two fixes to the existing Skeleton

- **Bones use `accent`, not `muted`, as shadcn's do.** In dark mode `muted` and `card` are the same color (neutral-900), so a skeleton inside a Card was invisible, including the existing Card example. `accent` is one step lighter in dark (neutral-800) and unchanged in light (neutral-200).
- **Pulse breathes toward the text color instead of fading out.** Fading a bone to 50% only moved it toward a page it nearly matches already: L 0.025 in either theme, half of Shimmer's lift. An overlay of the text color at 7%, whose opacity rises and falls, moves it L 0.05 away from the page in both themes, the same as Shimmer. It animates opacity only, so it stays as cheap as before.

- **Why light needs 60%.** The dark bone (neutral-900, L 0.215) lifts by L 0.052 at 7% toward the text color. The light bone (neutral-200, L 0.915) lifts by only 0.006 at 7% white, which is invisible; even pure white lifts it at most 0.085. 60% white matches the dark lift.
- **One band for the page.** The band's gradient is fixed to the viewport (`background-attachment: fixed`), so it travels at one speed whatever a bone's width. This answers Batch 1's objection that a per-bone sweep runs faster on narrow bones.
- **Reduced motion:** all three stand still, as Skeleton does today.

### Rejected

- **Glint** (a quick diagonal gleam every 3.2s, then rest): between gleams the page looks frozen, and it has Shimmer's repaint cost without its steady feel.
- **Tint** (bones breathing toward a 14% Acid): Acid on every bone draws attention to the waiting itself, which is loud on a full page.

## Approaches

**How Wave knows each bone's place in the reading order.**

- A. A `SkeletonGroup` wrapper. After mounting, it numbers the skeletons inside it in document order, which is reading order, through a `--skeleton-index` style. Picked: one wrapper per loading screen, no per-bone bookkeeping, and the group can also set the variant for every skeleton inside it.
- B. An `index` prop on every `Skeleton`. Rejected: every example would count bones by hand, and inserting one renumbers the rest.
- C. CSS `sibling-index()`. Rejected: Chrome-only today, and it counts siblings, not reading order across nested layouts.

Cost of A: before the group's effect runs (one frame after hydration), wave bones fade in unison.

**Where the CSS lives.** Pulse and Wave need a keyframe for the breath, and Shimmer needs one that moves the band, so both go in the `perceptionui/tailwind.css` package beside the spinner animations, as `animate-skeleton-breathe` and `animate-skeleton-shimmer`. Skeleton then depends on the package, like Spinner. 0.2.0 was already published (2026-12-15, without these animations), so the package goes to 0.3.0.

## API

- `Skeleton`: `variant?: "pulse" | "wave" | "shimmer"`. Without one, it takes its group's variant, or `pulse`.
- `SkeletonGroup`: a `div` with `variant` (default `pulse`) and `aria-busy="true"`, which numbers its wave skeletons. Its children decide the layout.
- Theme strengths are set on the component with Tailwind's `dark:` variant, so they follow the user's dark class, not this site's `data-theme`.

## Docs

The Skeleton page gains a Customize panel with the three variants, and examples for Wave (a loading list in a `SkeletonGroup`) and Shimmer (the card example). It notes Shimmer's two costs:

- it repaints every bone on every frame, so prefer Pulse or Wave on very long lists;
- iOS Safari ignores `background-attachment: fixed`, so there each bone sweeps on its own.

## Left to the builder

The exact Customize panel layout and which existing examples move into a group.
