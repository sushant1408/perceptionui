/**
 * The Depth mark, in a 100×100 viewBox. Final values from
 * docs/superpowers/specs/2026-12-10-logo-design.md. Everything that draws the logo
 * (React components, favicon, Apple icon, social image) derives from this object.
 */
export const LOGO = {
  viewBox: "0 0 100 100",
  back: { x: 36, y: 14 },
  front: { x: 14, y: 36 },
  size: 50,
  radius: 13,
  window: { cx: 50, cy: 50, r: 10 },
} as const;

/** The front layer as one path: a rounded square with the window cut out (use fill-rule="evenodd"). */
export function frontLayerPath(): string {
  const { size: s, radius: r } = LOGO;
  const { x, y } = LOGO.front;
  const { cx, cy, r: w } = LOGO.window;
  const corner = `A${r} ${r} 0 0 1`;
  const square =
    `M${x + r} ${y}H${x + s - r}${corner} ${x + s} ${y + r}` +
    `V${y + s - r}${corner} ${x + s - r} ${y + s}` +
    `H${x + r}${corner} ${x} ${y + s - r}` +
    `V${y + r}${corner} ${x + r} ${y}Z`;
  const hole = `M${cx - w} ${cy}A${w} ${w} 0 1 0 ${cx + w} ${cy}A${w} ${w} 0 1 0 ${cx - w} ${cy}Z`;
  return square + hole;
}

/** Standalone SVG markup for image routes, which can't use CSS variables. */
export function logoSvg(colors: { front: string; back: string }, px = 100): string {
  const { size, radius } = LOGO;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${LOGO.viewBox}">` +
    `<rect x="${LOGO.back.x}" y="${LOGO.back.y}" width="${size}" height="${size}" rx="${radius}" fill="${colors.back}"/>` +
    `<path d="${frontLayerPath()}" fill-rule="evenodd" fill="${colors.front}"/>` +
    `</svg>`
  );
}

/**
 * The mark in one color, for places that draw every logo in their own text color, such as the shadcn
 * registry directory. It follows the host page's `--foreground`: the front layer is solid and the back
 * layer is soft, seen through the window. Cropped to the mark, with single-quoted attributes so the
 * string drops into JSON as it is.
 */
export function oneColorLogoSvg(): string {
  const { size, radius, back, front } = LOGO;
  // The crop is the smallest square around both layers, plus a margin.
  const margin = 2;
  const origin = Math.min(back.x, back.y, front.x, front.y) - margin;
  const side = Math.max(back.x, back.y, front.x, front.y) + size + margin - origin;
  return (
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${origin} ${origin} ${side} ${side}' fill='var(--foreground)'>` +
    `<rect x='${back.x}' y='${back.y}' width='${size}' height='${size}' rx='${radius}' fill-opacity='.42'/>` +
    `<path fill-rule='evenodd' d='${frontLayerPath()}'/>` +
    `</svg>`
  );
}
