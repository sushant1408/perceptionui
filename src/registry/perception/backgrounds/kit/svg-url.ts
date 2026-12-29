/** Markup inside an SVG of a given size, as a CSS image. */
export const svgUrl = (width: number, height: number, markup: string, attributes = "") =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}' ${attributes}>${markup}</svg>`)}")`;
