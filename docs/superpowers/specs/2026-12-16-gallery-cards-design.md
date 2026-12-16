# Gallery cards: decided

Status: decided by the user on 2026-12-16, from four prototype rounds at /proto/gallery.

## What ships

The /components and /utilities pages show each docs page as a card: a sketch of the component on
top, its name and description below.

- **Sketch:** a small grayscale drawing of each component, built from plain shapes (no screenshots,
  no live demos). One drawing per component and per utility. Its key part (the selected day, the
  active tab, the Switch's track) turns the accent color while the card is pointed at or focused.
- **Tilt:** the drawing sits on a small sheet over a faint 16px dot grid. At rest the sheet leans
  back: `rotateX(19deg) rotateZ(-4.75deg) translateY(4px)`. Pointing at or focusing the card stands
  it up: `rotate(0) translateY(-4px)`, with a deeper shadow. 420ms in, 300ms out, both on
  `cubic-bezier(0.32, 0.72, 0, 1)`. With reduced motion the sheet stays upright and nothing moves.
- **Stage height** 216px. Card corners 16px; the card is one surface, not a gray panel over a white one.
- **Corner labels:** the card's number (01, 02, ...) in mono at top left, its family as a chip at
  top right. Utilities have no family, so no chip.
- **Family chips** above the grid on /components: All, then each family (Inputs, Actions, Overlays,
  Navigation, Feedback, Display) with its count. One is pressed at a time; they combine with search.

## Rejected

- **Round 1 (Corner, Lift-off, Stage):** compact text cards with a live demo appearing on hover.
  Rejected: until hovered, the cards had an empty-looking space.
- **Round 2 (Tile, Unfold, Showcase):** icon tiles, a preview dropping below the card, an
  always-live demo beside the text. Rejected as a set: none looked right.
- **Round 3 (Sketch, Live, Reveal):** the gray-panel card from the user's reference. Sketch was the
  right idea, but the flat gray panel over a white body looked exactly like Chakra UI's gallery.
  Live demos were too small to read at card size; Reveal added motion without fixing that.
- **Round 4 (Layers, Ink):** Layers put an accent copy of every drawing behind it, like the logo;
  on 61 cards it was the busiest grid, and big drawings became blocks of accent. Ink used a dark
  inset panel in both themes; a wall of dark panels was heavy on a light page.
