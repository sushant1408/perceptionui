"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { rgba } from "./kit/rgba";

export interface BeamsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the grid: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the beams. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the beams travel, as a multiple of 220 pixels per second, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** The size of a grid square, in pixels, from 24 to 120. @defaultValue 56 */
  cellSize?: number;
  /** How many beams set off each second, from 0.1 to 5. @defaultValue 1.2 */
  beamsPerSecond?: number;
  /** The length of a beam's tail, in pixels, from 20 to 400. @defaultValue 120 */
  tail?: number;
  /** How opaque the grid is, from 0 (hidden) to 0.4. @defaultValue 0.09 */
  gridOpacity?: number;
  /** The width of a grid line, in pixels, from 0.5 to 3. @defaultValue 1 */
  gridLineWidth?: number;
  /** The width of a beam, in pixels, from 0.5 to 4. @defaultValue 1.5 */
  beamWidth?: number;
}

export const BEAMS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  cellSize: 56,
  beamsPerSecond: 1.2,
  tail: 120,
  gridOpacity: 0.09,
  gridLineWidth: 1,
  beamWidth: 1.5,
} as const;

type BeamsSettings = Required<Omit<BeamsBackgroundProps, "className" | "color" | "accentColor" | "speed">>;
type Beam = { horizontal: boolean; line: number; head: number; dir: 1 | -1; pace: number };

const BEAM_PACE = 220;

function beamsScene(ctx: CanvasRenderingContext2D, _canvas: HTMLCanvasElement, read: () => BeamsSettings): CanvasScene {
  let beams: Beam[] = [];
  let size = { width: 0, height: 0 };
  let debt = 0;
  const launch = () => {
    const cell = Math.max(8, read().cellSize);
    const horizontal = Math.random() < 0.5;
    const lines = Math.floor((horizontal ? size.height : size.width) / cell);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const length = horizontal ? size.width : size.height;
    beams.push({ horizontal, line: 1 + Math.floor(Math.random() * Math.max(1, lines - 1)), head: dir === 1 ? 0 : length, dir, pace: BEAM_PACE * (0.8 + Math.random() * 0.4) });
    return beams[beams.length - 1];
  };
  return {
    resize(next) {
      // A box that grows or shrinks keeps its beams; leaving the box retires them as usual. Only the
      // first real size opens mid-flight, with a few beams already on their way.
      const fresh = size.width <= 1 || size.height <= 1;
      size = next;
      if (!fresh) return;
      beams = [];
      for (let i = 0; i < 6; i++) {
        const beam = launch();
        beam.head += beam.dir * Math.random() * (beam.horizontal ? size.width : size.height) * 0.8;
      }
    },
    frame(_t, dt, { width, height }, colors) {
      const { beamsPerSecond, tail, gridOpacity, gridLineWidth, beamWidth } = read();
      const cell = Math.max(8, read().cellSize);
      const ox = (width % cell) / 2;
      const oy = (height % cell) / 2;
      if (gridOpacity > 0) {
        ctx.lineWidth = gridLineWidth;
        ctx.strokeStyle = rgba(colors.color, gridOpacity);
        ctx.beginPath();
        for (let x = ox; x <= width; x += cell) {
          ctx.moveTo(Math.round(x) + 0.5, 0);
          ctx.lineTo(Math.round(x) + 0.5, height);
        }
        for (let y = oy; y <= height; y += cell) {
          ctx.moveTo(0, Math.round(y) + 0.5);
          ctx.lineTo(width, Math.round(y) + 0.5);
        }
        ctx.stroke();
      }
      debt += dt * beamsPerSecond;
      while (debt >= 1) {
        launch();
        debt -= 1;
      }
      ctx.lineCap = "round";
      ctx.lineWidth = beamWidth;
      for (const beam of beams) {
        beam.head += beam.dir * beam.pace * dt;
        const fixed = Math.round((beam.horizontal ? oy : ox) + beam.line * cell) + 0.5;
        const start = beam.head - beam.dir * tail;
        const [x0, y0, x1, y1] = beam.horizontal ? [start, fixed, beam.head, fixed] : [fixed, start, fixed, beam.head];
        const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
        gradient.addColorStop(0, rgba(colors.accent, 0));
        gradient.addColorStop(1, rgba(colors.accent, 0.9));
        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.fillStyle = rgba(colors.accent, 0.18);
        ctx.beginPath();
        ctx.arc(x1, y1, beamWidth * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      beams = beams.filter((beam) => {
        const length = beam.horizontal ? width : height;
        return beam.dir === 1 ? beam.head - tail < length : beam.head + tail > 0;
      });
      // Fade everything toward the edges, so the grid reads as a field, not a sheet of graph paper.
      ctx.globalCompositeOperation = "destination-in";
      const fade = ctx.createRadialGradient(width / 2, height * 0.45, 0, width / 2, height * 0.45, Math.max(1, Math.hypot(width, height) * 0.55));
      fade.addColorStop(0, "rgba(0,0,0,1)");
      fade.addColorStop(0.6, "rgba(0,0,0,0.85)");
      fade.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
    },
  };
}

/** A faint grid with pulses of light running along its lines, fading toward the edges, behind content. */
export function BeamsBackground({
  className,
  color = BEAMS_BACKGROUND_DEFAULTS.color,
  accentColor = BEAMS_BACKGROUND_DEFAULTS.accentColor,
  speed = BEAMS_BACKGROUND_DEFAULTS.speed,
  cellSize = BEAMS_BACKGROUND_DEFAULTS.cellSize,
  beamsPerSecond = BEAMS_BACKGROUND_DEFAULTS.beamsPerSecond,
  tail = BEAMS_BACKGROUND_DEFAULTS.tail,
  gridOpacity = BEAMS_BACKGROUND_DEFAULTS.gridOpacity,
  gridLineWidth = BEAMS_BACKGROUND_DEFAULTS.gridLineWidth,
  beamWidth = BEAMS_BACKGROUND_DEFAULTS.beamWidth,
}: BeamsBackgroundProps) {
  return (
    <CanvasLayer
      slot="beams-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ cellSize, beamsPerSecond, tail, gridOpacity, gridLineWidth, beamWidth }}
      scene={beamsScene}
    />
  );
}
