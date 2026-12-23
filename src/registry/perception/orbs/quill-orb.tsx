"use client";

import { rgba } from "../backgrounds/kit/rgba";
import { noise3 } from "../backgrounds/kit/value-noise";
import { bandAt } from "./kit/bands";
import { heat, isSmall, scaledLine } from "./kit/marks";
import { CanvasOrb } from "./kit/orb-canvas";
import type { OrbFrame, OrbProps } from "./kit/orb-layer";
import { REACH, within } from "./kit/reach";
import type { OrbVoiceState } from "./kit/voice";
import { withDefaults } from "./kit/with-defaults";

export type { OrbVoiceState };

export interface QuillOrbProps extends OrbProps {
  /** The color of the pins: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the pins a voice has raised. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How many pins there are, from 40 to 2000. High counts cost frames. An orb below 64px draws fewer. @defaultValue 720 */
  pins?: number;
  /** How fast it turns, from -3 to 3. Negative turns the other way. @defaultValue 0.5 */
  spin?: number;
  /** Where the pins start, as a share of the radius, from 0.05 to 1. @defaultValue 0.5 */
  core?: number;
  /** How long the pins are at rest, as a share of the radius, from 0 to 0.9. @defaultValue 0.5 */
  length?: number;
  /** How far the pins lean along the turn, from -3 to 3. @defaultValue 0.5 */
  comb?: number;
  /** The radius of a pin's head, in pixels, from 0 to 8. Heads shrink on a small orb. @defaultValue 2.6 */
  headSize?: number;
  /** How thick a pin is, in pixels, from 0.5 to 4. @defaultValue 0.9 */
  lineWidth?: number;
  /** How opaque the pins are next to their heads, from 0 to 1. @defaultValue 0.4 */
  stemOpacity?: number;
  /** How far the ball tips toward the viewer, in degrees, from -90 to 90. @defaultValue 20 */
  tilt?: number;
  /** How far a voice raises the pins, from 0 to 1.2. @defaultValue 0.6 */
  rise?: number;
  /** How much a voice grows the heads, from 0 to 3. @defaultValue 0.8 */
  bloom?: number;
  /** How readily a raised pin takes the accent color, from 0 to 3. At 0 it never does. @defaultValue 1.9 */
  glow?: number;
  /** How much faster a full voice makes the pins shift, as a multiple of their calm pace, from 0 to 10. @defaultValue 2.3 */
  stir?: number;
}

export const QUILL_ORB_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  voice: false,
  sensitivity: 1,
  attack: 45,
  release: 220,
  pins: 720,
  spin: 0.5,
  core: 0.5,
  length: 0.5,
  comb: 0.5,
  headSize: 2.6,
  lineWidth: 0.9,
  stemOpacity: 0.4,
  tilt: 20,
  rise: 0.6,
  bloom: 0.8,
  glow: 1.9,
  stir: 2.3,
};

/** How far the pins shift, and how far the ball turns in radians, per second at `speed={1}` and `spin={1}`. */
const RATE = 0.35;
const DEPTHS = 9;
const HEATS = 4;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function quill(read: () => Required<Omit<QuillOrbProps, keyof OrbProps | "color" | "accentColor">>) {
  let turn = 0;
  let phase = 0;
  let points: { x: number; y: number; z: number; odd: number }[] = [];
  return (ctx: CanvasRenderingContext2D, { dt, sound, colors: [ink, accent], width }: OrbFrame, r: number) => {
    const p = read();
    turn += dt * RATE * p.spin;
    phase += dt * RATE * (1 + p.stir * sound.level);
    const small = isSmall(width);
    const count = Math.max(1, Math.round(small ? p.pins * 0.22 : p.pins));
    if (points.length !== count)
      points = Array.from({ length: count }, (_, i) => {
        const y = 1 - ((i + 0.5) / count) * 2;
        const ring = Math.sqrt(1 - y * y);
        const a = i * GOLDEN_ANGLE;
        return { x: Math.cos(a) * ring, y, z: Math.sin(a) * ring, odd: Math.abs(noise3(i * 1.7, 3.1, 0.4)) };
      });
    const tilt = (p.tilt * Math.PI) / 180;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const stems = Array.from({ length: DEPTHS * HEATS }, () => new Path2D());
    const heads = Array.from({ length: DEPTHS * HEATS }, () => new Path2D());
    const place = (point: { x: number; y: number; z: number }, a: number, k: number) => {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const z = point.x * s + point.z * c;
      return [(point.x * c - point.z * s) * k * r, -(point.y * ct - z * st) * k * r, point.y * st + z * ct] as const;
    };
    const dot = p.headSize && Math.max(small ? 0.7 : 0.5, p.headSize * Math.min(1.4, r / 130));
    // A head never grows past the room left outside the core.
    const largest = Math.max(0, REACH - p.core) * r;
    for (const point of points) {
      // Each stands up with its pitch: lows around the middle, highs toward the poles.
      const band = bandAt(sound.bands, Math.abs(point.y) ** 0.8);
      const drift = 0.5 + 0.5 * noise3(point.x * 2.4 + phase, point.y * 2.4 + 7, point.z * 2.4 - phase * 0.6);
      const up = band * (0.35 + 0.65 * drift) * (0.7 + 0.6 * point.odd);
      const reach = Math.min(largest, dot * 1.15 * (1 + p.bloom * up));
      const length = within(p.length * (0.5 + 0.8 * drift) + p.rise * up, REACH - p.core - reach / r);
      const comb = p.comb * length;
      const [ax, ay] = place(point, turn, p.core);
      const [mx, my] = place(point, turn - comb * 0.4, p.core + length * 0.5);
      const [bx, by, bz] = place(point, turn - comb, p.core + length);
      const near = (bz + 1) / 2;
      const depth = Math.min(DEPTHS - 1, Math.max(0, Math.floor(near * DEPTHS)));
      const at = depth * HEATS + Math.min(HEATS - 1, Math.floor(up * p.glow * HEATS));
      const size = Math.min(reach, dot * (0.55 + 0.6 * near) * (1 + p.bloom * up));
      stems[at].moveTo(ax, ay);
      stems[at].quadraticCurveTo(mx, my, bx, by);
      heads[at].moveTo(bx + size, by);
      heads[at].arc(bx, by, size, 0, Math.PI * 2);
    }
    ctx.lineCap = "round";
    ctx.lineWidth = scaledLine(p.lineWidth, r);
    for (let d = 0; d < DEPTHS; d++) {
      const opacity = 0.08 + 0.92 * ((d + 0.5) / DEPTHS) ** 1.7;
      for (let level = 0; level < HEATS; level++) {
        const color = rgba(heat(ink, accent, level / (HEATS - 1)), opacity);
        const at = d * HEATS + level;
        ctx.globalAlpha = p.stemOpacity;
        ctx.strokeStyle = color;
        ctx.stroke(stems[at]);
        ctx.globalAlpha = 1;
        ctx.fillStyle = color;
        ctx.fill(heads[at]);
      }
    }
  };
}

/** A ball of round-headed pins. It turns slowly at rest, and a voice raises the pins that match its pitch. */
export function QuillOrb(props: QuillOrbProps) {
  const { className, onVoiceChange, color, accentColor, speed, voice, sensitivity, attack, release, ...own } = withDefaults(QUILL_ORB_DEFAULTS, props);
  return <CanvasOrb slot="quill-orb" {...{ className, onVoiceChange, speed, voice, sensitivity, attack, release }} colors={[color, accentColor]} props={own} create={quill} />;
}
