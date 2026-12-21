export type RGB = [number, number, number];

let colorProbe: CanvasRenderingContext2D | null | undefined;

/** A CSS color (a variable, oklch(), currentColor, anything) as 0 to 1 RGB, read by painting it on a 1px canvas. */
export function resolveColor(el: Element, css: string): RGB {
  const holder = document.createElement("span");
  holder.style.color = css;
  el.appendChild(holder);
  const computed = getComputedStyle(holder).color;
  holder.remove();
  if (colorProbe === undefined) colorProbe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!colorProbe) return [0, 0, 0];
  colorProbe.clearRect(0, 0, 1, 1);
  colorProbe.fillStyle = computed;
  colorProbe.fillRect(0, 0, 1, 1);
  const [r, g, b] = colorProbe.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

export const rgba = ([r, g, b]: RGB, a: number) => `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;
