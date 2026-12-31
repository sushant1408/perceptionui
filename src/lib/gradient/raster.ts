import { falloff } from "@/registry/perception/backgrounds/kit/falloff";
import { channels, type Gradient, stopsInOrder } from "./model";

type Triple = [number, number, number];
type Paint = (x: number, y: number) => Triple;

/** Which way a point is, as a share of a full turn clockwise from the top. */
const turnOf = (across: number, down: number) => Math.atan2(across, -down) / (Math.PI * 2);

/** Pools over a background, each one blended onto what is behind it. */
function meshPaint({ pools, softness }: Gradient, background: string, width: number, height: number): Paint {
  const base = channels(background);
  const shares = falloff(softness);
  const solid = shares[0][1];
  const steps = shares.length - 1;
  const paints = pools.map((pool) => ({ ...pool, rgb: channels(pool.color), top: pool.strength / 100 }));
  return (left, top) => {
    const x = (left / width) * 100;
    const y = (top / height) * 100;
    let [r, g, b] = base;
    for (const paint of paints) {
      const across = (x - paint.x) / paint.width;
      const down = (y - paint.y) / paint.height;
      const distance = Math.sqrt(across * across + down * down);
      if (distance >= 1) continue;
      const step = Math.max(0, ((distance - solid) / (1 - solid)) * steps);
      const from = Math.min(steps - 1, Math.floor(step));
      const alpha = (shares[from][0] + (shares[from + 1][0] - shares[from][0]) * (step - from)) * paint.top;
      r += (paint.rgb[0] - r) * alpha;
      g += (paint.rgb[1] - g) * alpha;
      b += (paint.rgb[2] - b) * alpha;
    }
    return [r, g, b];
  };
}

function toOklab(hex: string): Triple {
  const [r, g, b] = channels(hex).map((value) => (value <= 10.31475 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

function fromOklab([lightness, a, b]: Triple): Triple {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return linear.map((value) => 255 * (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055)) as Triple;
}

const SHADES = 2048;

/** Every color along the stops, worked out once: a big image asks for each of them many times. */
function shadesOf(pools: Gradient["pools"]): Triple[] {
  const stops = stopsInOrder(pools).map(({ color, stop }) => ({ at: stop / 100, lab: toOklab(color) }));
  return Array.from({ length: SHADES + 1 }, (_, index) => {
    const at = index / SHADES;
    const next = stops.findIndex((stop) => stop.at > at);
    if (next === 0) return fromOklab(stops[0].lab);
    if (next === -1) return fromOklab(stops[stops.length - 1].lab);
    const [from, to] = [stops[next - 1], stops[next]];
    const share = (at - from.at) / (to.at - from.at);
    return fromOklab(from.lab.map((value, i) => value + (to.lab[i] - value) * share) as Triple);
  });
}

/** Colors along a line, out from a center, or around one. */
function stopsPaint({ type, angle, centerX, centerY, pools }: Gradient, width: number, height: number): Paint {
  const shades = shadesOf(pools);
  const x = (centerX / 100) * width;
  const y = (centerY / 100) * height;
  const turn = (angle * Math.PI) / 180;
  const [across, down] = [Math.sin(turn), -Math.cos(turn)];
  const length = Math.abs(width * across) + Math.abs(height * down);
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const along: Record<string, (left: number, top: number) => number> = {
    linear: (left, top) => ((left - width / 2) * across + (top - height / 2) * down) / length + 0.5,
    radial: (left, top) => Math.sqrt((left - x) ** 2 + (top - y) ** 2) / radius,
    conic: (left, top) => (((turnOf(left - x, top - y) - angle / 360) % 1) + 1) % 1,
  };
  const at = along[type];
  return (left, top) => shades[Math.round(Math.min(1, Math.max(0, at(left, top))) * SHADES)];
}

/**
 * The gradient as red, green, blue and alpha bytes, drawn the way a browser draws its CSS, so an image of
 * it matches the page. `background` is a hex: an image can't follow a theme. Grain is left to the caller.
 */
export function rasterize(gradient: Gradient, background: string, width: number, height: number) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  const paint = gradient.type === "mesh" || gradient.pools.length === 0 ? meshPaint(gradient, background, width, height) : stopsPaint(gradient, width, height);
  for (let row = 0, at = 0; row < height; row++) {
    for (let column = 0; column < width; column++, at += 4) {
      const [r, g, b] = paint(column + 0.5, row + 0.5);
      pixels[at] = r;
      pixels[at + 1] = g;
      pixels[at + 2] = b;
      pixels[at + 3] = 255;
    }
  }
  return pixels;
}

/** Whether dark text reads better on the side the words sit on, the left. */
export function isLightBehindWords(gradient: Gradient, background: string) {
  const [width, height] = [16, 10];
  const pixels = rasterize(gradient, background, width, height);
  let light = 0;
  for (let row = 2; row < 8; row++) {
    for (let column = 1; column < 7; column++) {
      const [r, g, b] = [0, 1, 2].map((part) => (pixels[(row * width + column) * 4 + part] / 255) ** 2.2);
      light += (0.2126 * r + 0.7152 * g + 0.0722 * b) / 36;
    }
  }
  return light > 0.18;
}
