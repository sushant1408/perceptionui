# perceptionui

Shared Tailwind CSS utilities for [PerceptionUI](https://perceptionui.dev) components:

- `morph`, `morph-surface`, `morph-content`: a dialog grows out of the button that opened it.
- `animate-spinner-*`: the animations behind the Spinner variants.
- `animate-skeleton-*`: the animations behind the Skeleton variants (pulse, wave, shimmer).
- `animate-marquee-x`, `animate-marquee-y`: the endless loop behind Marquee.
- `animate-text-*`: the animations behind the text components (TextReveal, TextLoop, ScrollText).
- `scroll-fade` and its edge and size utilities: the edges of a scroll container fade out where there is more to scroll.

## Install

```bash
npm install perceptionui
```

Then import it in your global CSS file, right after Tailwind:

```css
@import "tailwindcss";
@import "perceptionui/tailwind.css";
```

Requires Tailwind CSS 4.1 or later.

## Docs

- [Morph](https://perceptionui.dev/docs/utilities/morph)
- [Scroll Fade](https://perceptionui.dev/docs/utilities/scroll-fade)

## License

MIT
