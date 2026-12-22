"use client";

import { cn } from "@/registry/perception/lib/utils";
import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";
import { noise3 } from "./kit/value-noise";

export interface GlyphsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. The characters use the layer's font, monospace unless a class here sets another. */
  className?: string;
  /** The color of the characters: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color characters take near the pointer. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the waves of characters move, as a multiple of their natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether characters near the pointer light up and scramble. @defaultValue true */
  interactive?: boolean;
  /** The characters drawn, picked at random. @defaultValue "01{}[]()<>/\\|=+-*:;.,_#$%&" */
  characters?: string;
  /** The width of one character's cell, in pixels, from 10 to 40. @defaultValue 16 */
  cellSize?: number;
  /** How much of the area shows characters at once, from 0 to 1. @defaultValue 0.42 */
  density?: number;
  /** The size of the waves: higher is smaller and busier, from 0.3 to 6. @defaultValue 1.4 */
  scale?: number;
  /** How often characters change, per second, from 0 to 8. @defaultValue 1.5 */
  scramble?: number;
  /** How opaque the characters are, from 0.05 to 1. @defaultValue 0.22 */
  opacity?: number;
  /** How far the pointer reaches, in pixels, from 0 to 400. @defaultValue 140 */
  pointerRadius?: number;
  /** How bright the characters near the pointer get, from 0 to 1. @defaultValue 0.7 */
  glow?: number;
}

export const GLYPHS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  characters: "01{}[]()<>/\\|=+-*:;.,_#$%&",
  cellSize: 16,
  density: 0.42,
  scale: 1.4,
  scramble: 1.5,
  opacity: 0.22,
  pointerRadius: 140,
  glow: 0.7,
} as const;

type GlyphsSettings = Required<Omit<GlyphsBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

const WAVE_PACE = 0.12;

function glyphsScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => GlyphsSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  const family = getComputedStyle(canvas).fontFamily || "monospace";
  // One character per cell, each with its own moment to change next, so the scramble never ticks in unison.
  let chars: string[] = [];
  let nextSwap: number[] = [];
  let cols = 0;
  let rows = 0;
  let size = { width: 0, height: 0 };
  let laidOut = "";
  const pick = (set: string[]) => set[Math.floor(Math.random() * set.length)] ?? "";
  const layout = (cell: number, set: string[]) => {
    cols = Math.ceil(size.width / cell) + 1;
    rows = Math.ceil(size.height / (cell * 1.25)) + 1;
    chars = Array.from({ length: cols * rows }, () => pick(set));
    nextSwap = Array.from({ length: cols * rows }, () => Math.random());
  };
  return {
    resize(next) {
      size = next;
      laidOut = "";
    },
    frame(t, _dt, { width: w, height: h }, colors, real) {
      pointer.ease(real, 10);
      const { interactive, characters, density, scale, scramble, opacity, pointerRadius, glow } = read();
      const cell = Math.max(4, read().cellSize);
      const set = [...characters];
      const key = `${w}x${h}|${cell}|${characters}`;
      if (key !== laidOut) {
        layout(cell, set);
        laidOut = key;
      }
      if (set.length === 0) return;
      const lineH = cell * 1.25;
      ctx.font = `${Math.round(cell * 0.78)}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const { sx, sy } = pointer.p;
      const on = interactive ? pointer.p.on : 0;
      const f = scale / 400;
      for (let r = 0; r < rows; r++) {
        const y = r * lineH + lineH / 2;
        if (y - lineH > h) break;
        for (let c = 0; c < cols; c++) {
          const x = c * cell + cell / 2;
          const i = r * cols + c;
          // noise3 runs about -1 to 1, mostly near 0; this spreads it over 0 to 1 before thresholding.
          const n = Math.min(1, Math.max(0, noise3(x * f, y * f, t * WAVE_PACE) * 0.9 + 0.5));
          // Characters surface only where the wave is high, fading in at its edge.
          const level = (n - (1 - density)) / 0.15;
          const near = pointerRadius > 0 && on > 0.01 ? Math.max(0, 1 - Math.hypot(x - sx, y - sy) / pointerRadius) * on : 0;
          if (level <= 0 && near <= 0.02) continue;
          const a = Math.min(1, Math.max(0, level));
          const busy = a > 0 && a < 1 ? 1 : 0.15;
          nextSwap[i] -= real * scramble * (busy + near * 4);
          if (nextSwap[i] <= 0) {
            chars[i] = pick(set);
            nextSwap[i] = 0.5 + Math.random();
          }
          const hot = near * near;
          ctx.fillStyle = hot > 0.05 ? rgba(colors.accent, Math.min(1, glow * hot + opacity * a)) : rgba(colors.color, opacity * a);
          ctx.fillText(chars[i], x, y);
        }
      }
    },
    dispose() {
      pointer.dispose();
    },
  };
}

/** Waves of monospace characters surfacing and scrambling, stirred by the pointer, behind content. */
export function GlyphsBackground({
  className,
  color = GLYPHS_BACKGROUND_DEFAULTS.color,
  accentColor = GLYPHS_BACKGROUND_DEFAULTS.accentColor,
  speed = GLYPHS_BACKGROUND_DEFAULTS.speed,
  interactive = GLYPHS_BACKGROUND_DEFAULTS.interactive,
  characters = GLYPHS_BACKGROUND_DEFAULTS.characters,
  cellSize = GLYPHS_BACKGROUND_DEFAULTS.cellSize,
  density = GLYPHS_BACKGROUND_DEFAULTS.density,
  scale = GLYPHS_BACKGROUND_DEFAULTS.scale,
  scramble = GLYPHS_BACKGROUND_DEFAULTS.scramble,
  opacity = GLYPHS_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = GLYPHS_BACKGROUND_DEFAULTS.pointerRadius,
  glow = GLYPHS_BACKGROUND_DEFAULTS.glow,
}: GlyphsBackgroundProps) {
  return (
    <CanvasLayer
      slot="glyphs-background"
      className={cn("font-mono", className)}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, characters, cellSize, density, scale, scramble, opacity, pointerRadius, glow }}
      scene={glyphsScene}
    />
  );
}
