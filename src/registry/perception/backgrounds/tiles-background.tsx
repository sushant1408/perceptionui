"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { createGuide } from "./kit/guide";
import { oncePer } from "./kit/once";
import { rgba } from "./kit/rgba";

export interface TilesBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the squares: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the accented squares. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves on its own, as a multiple of its natural pace, from 0 to 3. It follows the pointer and fades at any speed. @defaultValue 1 */
  speed?: number;
  /** Whether it follows the pointer. When off it only wanders. @defaultValue true */
  interactive?: boolean;
  /** The size of a square and the gap beside it, in pixels, from 14 to 120. @defaultValue 30 */
  cellSize?: number;
  /** The gap between squares, in pixels, from 0 to 24. @defaultValue 3 */
  gap?: number;
  /** How far around the pointer squares turn over, in pixels, from 10 to 320. @defaultValue 62 */
  radius?: number;
  /** How long a square stays turned, in seconds, from 0 to 5. At 0 none turn. @defaultValue 0.9 */
  hold?: number;
  /** How briskly a square turns, from 10 to 400. @defaultValue 90 */
  stiffness?: number;
  /** How opaque the squares at rest are, from 0 to 0.4. @defaultValue 0.03 */
  restOpacity?: number;
  /** The share of the turned squares in the accent color, from 0 to 1. @defaultValue 0.35 */
  accentShare?: number;
  /** How opaque the turned squares are, from 0.05 to 1. @defaultValue 0.55 */
  opacity?: number;
  /** How fast it wanders when no pointer is over it, as a multiple of its natural pace, from 0 to 3. At 0 it doesn't. @defaultValue 1 */
  wander?: number;
}

export const TILES_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  cellSize: 30,
  gap: 3,
  radius: 62,
  hold: 0.9,
  stiffness: 90,
  restOpacity: 0.03,
  accentShare: 0.35,
  opacity: 0.55,
  wander: 1,
} as const;

type TilesSettings = Required<Omit<TilesBackgroundProps, "className" | "color" | "accentColor">>;

type Tile = { turn: number; pace: number; hold: number; wait: number; across: boolean; seed: number };

// Squares on springs: half a turn over where the guide passes, and back again when their hold runs out.
function tilesScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => TilesSettings): CanvasScene {
  const guide = createGuide(canvas);
  const first = oncePer();
  let cols = 0;
  let rows = 0;
  let tiles: Tile[] = [];
  const lay = (w: number, h: number, cell: number) => {
    const nextCols = Math.ceil(w / cell);
    const nextRows = Math.ceil(h / cell);
    if (nextCols === cols && nextRows === rows) return;
    const old = tiles;
    // A square keeps its place in the grid, so a resize doesn't turn any back.
    tiles = Array.from({ length: nextCols * nextRows }, (_, i) => {
      const col = i % nextCols;
      const row = Math.floor(i / nextCols);
      if (col < cols && row < rows) return old[row * cols + col];
      return { turn: 0, pace: 0, hold: 0, wait: 0, across: true, seed: Math.abs(Math.sin((col + row * 211) * 91.7) * 43758.5) % 1 };
    });
    cols = nextCols;
    rows = nextRows;
  };
  const step = (seconds: number, w: number, h: number, wander: number, interactive: boolean) => {
    const v = read();
    const { g } = guide;
    guide.step(seconds, w, h, { wander, rate: 18, interactive });
    lay(w, h, v.cellSize);
    const moving = g.active && Math.hypot(g.x - g.px, g.y - g.py) > 0.05;
    const drag = 1.44 * Math.sqrt(v.stiffness);
    tiles.forEach((tile, i) => {
      const d = Math.hypot(((i % cols) + 0.5) * v.cellSize - g.x, (Math.floor(i / cols) + 0.5) * v.cellSize - g.y);
      if (moving && v.hold > 0 && d < v.radius * (0.75 + tile.seed * 0.5)) {
        if (tile.hold <= 0) {
          tile.wait = (d / v.radius) * 0.12;
          tile.across = Math.abs(g.vx) > Math.abs(g.vy);
        }
        tile.hold = v.hold * (0.8 + tile.seed * 0.4);
      }
      if (tile.wait > 0) {
        tile.wait -= seconds;
        return;
      }
      tile.hold -= seconds;
      tile.pace += (((tile.hold > 0 ? Math.PI : 0) - tile.turn) * v.stiffness - tile.pace * drag) * seconds;
      tile.turn += tile.pace * seconds;
    });
  };
  return {
    frame(_t, _dt, { width, height }, { color, accent }, real, still) {
      const v = read();
      if (!still) for (let i = 0; i < 2; i++) step(real / 2, width, height, v.wander * v.speed, v.interactive);
      else if (first([v.cellSize, v.radius, v.hold, v.stiffness, v.wander].join(), width, height)) {
        tiles = [];
        cols = rows = 0;
        guide.reset();
        for (let i = 0; i < 170; i++) step(1 / 60, width, height, v.wander, false);
      } else lay(width, height, v.cellSize);
      const size = Math.max(0, v.cellSize - v.gap);
      ctx.fillStyle = rgba(color, v.restOpacity);
      const turning: number[] = [];
      tiles.forEach((tile, i) => {
        if (Math.abs(tile.turn) > 0.01) turning.push(i);
        else if (v.restOpacity > 0) ctx.fillRect((i % cols) * v.cellSize + v.gap / 2, Math.floor(i / cols) * v.cellSize + v.gap / 2, size, size);
      });
      for (const i of turning) {
        const tile = tiles[i];
        const face = Math.cos(tile.turn);
        const lift = 1 + Math.abs(Math.sin(tile.turn)) * 0.18;
        const w = size * lift * (tile.across ? Math.abs(face) : 1);
        const h = size * lift * (tile.across ? 1 : Math.abs(face));
        const back = v.opacity * (0.55 + 0.45 * Math.abs(face)) * (0.55 + tile.seed * 0.45);
        ctx.fillStyle = face > 0 ? rgba(color, v.restOpacity * (3 - 2 * face)) : rgba(tile.seed < v.accentShare ? accent : color, back);
        ctx.fillRect(((i % cols) + 0.5) * v.cellSize - w / 2, (Math.floor(i / cols) + 0.5) * v.cellSize - h / 2, w, h);
      }
    },
    dispose: guide.dispose,
  };
}

/** A floor of small squares that turn over where the pointer passes, then turn back, behind content. */
export function TilesBackground({
  className,
  color = TILES_BACKGROUND_DEFAULTS.color,
  accentColor = TILES_BACKGROUND_DEFAULTS.accentColor,
  speed = TILES_BACKGROUND_DEFAULTS.speed,
  interactive = TILES_BACKGROUND_DEFAULTS.interactive,
  cellSize = TILES_BACKGROUND_DEFAULTS.cellSize,
  gap = TILES_BACKGROUND_DEFAULTS.gap,
  radius = TILES_BACKGROUND_DEFAULTS.radius,
  hold = TILES_BACKGROUND_DEFAULTS.hold,
  stiffness = TILES_BACKGROUND_DEFAULTS.stiffness,
  restOpacity = TILES_BACKGROUND_DEFAULTS.restOpacity,
  accentShare = TILES_BACKGROUND_DEFAULTS.accentShare,
  opacity = TILES_BACKGROUND_DEFAULTS.opacity,
  wander = TILES_BACKGROUND_DEFAULTS.wander,
}: TilesBackgroundProps) {
  return (
    <CanvasLayer
      slot="tiles-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ speed, interactive, cellSize, gap, radius, hold, stiffness, restOpacity, accentShare, opacity, wander }}
      scene={tilesScene}
    />
  );
}
