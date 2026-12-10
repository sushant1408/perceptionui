# PerceptionUI logo — direction decided

Decided 2026-12-10 from `/proto/logo` (variant 4, "Depth"). Geometry, motion and color are **final** (see below). Implementation: [brand identity design](2026-12-10-brand-identity-design.md).

## Final values (tuned 2026-12-10, defaults kept)

Settled on the control panel; the round-1 numbers held up. viewBox `0 0 100 100`.

- Layer size: 50 · offset: 22 · corner radius: 13 · window radius: 10 · gap: 0
- Parallax: 2.5 (front), −2 (back) · entrance: 650ms
- **Colors per theme (final):**
  - Dark: front layer gray `oklch(0.55 0.006 125)`, back layer Acid `oklch(0.9 0.224 125)`. Layer-to-layer contrast 3.8:1. (Paper-white front was rejected: 1.15:1 against Acid, the layers blurred.)
  - Light: front layer ink `oklch(0.165 0.005 125)`, back layer deep lime `oklch(0.71 0.177 125)`. Layer-to-layer 7.8:1.
  - A knockout gap was offered as the alternative fix and declined.
- Refinement round 2 (Gap, Porthole, Tunnel, Monogram) was explored and **rejected in favor of the original**. Gap 0 is a deliberate choice: one-color reproductions will merge the layers, accepted as a trade-off for the cleaner primary mark.

## Why this logo exists

PerceptionUI takes its name from the definition of perception (*notice, organize, interpret*) and stands against the sameness of AI-era websites. The components (later blocks, templates, backgrounds) exist to make a site get noticed, and every detail and interaction builds on the one before. The mark has to act out that idea, not just illustrate it.

## Direction: Depth

Two stacked rounded squares. The Acid back layer is visible only through a circular window in the front layer: the detail you notice is seen *through* the layers.

| Stage | Animation |
|---|---|
| Notice | The back layer arrives from the top right. |
| Organize | The front layer stacks on top from the bottom left; each builds on the one before. |
| Interpret | The window opens (spring) and the Acid detail shows through. |
| Interaction | Cursor parallax: the layers drift against each other and the window peeks across the color. |

### Geometry (viewBox 0 0 100 100, final)

- Back layer: `rect x=36 y=14 w=50 h=50 rx=13`, fill accent
- Front layer: `rect x=14 y=36 w=50 h=50 rx=13`, with a circular window at `(50, 50) r=10`
- Accent: **Acid** `oklch(0.9 0.224 125)` (electric chartreuse), chosen 2026-12-10 over Vermilion (the original placeholder), Cyan, Cobalt and Magenta. On dark it reads at 15:1; on paper only 1.2:1, so the light theme needs a decision for the logo (see the brand palette).
- Wordmark: "perceptionui", Geist semibold, tracking −0.045em

### Motion (final)

- Enter: back 650ms, delay 150ms; front 650ms, delay 330ms; both `cubic-bezier(0.32, 0.72, 0, 1)`, 12px diagonal travel with opacity 0 → 1
- Window: scale 0.15 → 1, 550ms, delay 850ms, `cubic-bezier(0.34, 1.56, 0.64, 1)`
- Parallax: front ±2.5, back ∓2 (viewBox units), 300ms ease-out; returns in 500ms on leave
- Reduced motion: no entrance, no parallax; the mark renders at rest

## Known weaknesses (resolved)

- **One color:** without two tones the layers merge. Accepted (gap 0).
- **Genericness / layer separation:** the paper-white front blurred into Acid in dark mode (1.15:1); fixed with the gray front layer (3.8:1).

## Rejected directions

| Direction | Idea | Its main cost |
|---|---|---|
| Signal | Dot grid organizing into a P, with one lit dot | Muddy at 16px; dot grids are common in developer tools |
| Lens | A P whose bowl is an eye that follows the cursor | Eye metaphor is familiar; hard to keep restrained |
| Period | "p." where the brand lives in one vermilion dot | Typographic and quiet; weak as a standalone symbol |
| Gestalt | Kanizsa discs implying a square | The illusion disappears at 16px |
| Saccade | An eye-tracking gaze path drawing a P | Thin lines vanish at small sizes; busy at rest |
| Focus | Autofocus brackets locking onto a dot | Not a letter; depends on the wordmark |

## Still open

Nothing. Deliverables are specified in the brand identity design.
