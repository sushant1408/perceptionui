"use client";

import { rgba } from "../backgrounds/kit/rgba";
import { bandAt } from "./kit/bands";
import { heat, isSmall, scaledLine } from "./kit/marks";
import { CanvasOrb } from "./kit/orb-canvas";
import type { OrbFrame, OrbProps } from "./kit/orb-layer";
import { REACH, within } from "./kit/reach";
import type { OrbVoiceState } from "./kit/voice";
import { withDefaults } from "./kit/with-defaults";

export type { OrbVoiceState };

export interface SpoolOrbProps extends OrbProps {
  /** The color of the thread: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of a thread a voice is shaking. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How many threads there are, from 4 to 80. An orb below 64px draws fewer. @defaultValue 34 */
  lines?: number;
  /** How thick the thread is, in pixels, from 0.5 to 5. It thins out on a small orb. @defaultValue 1.25 */
  lineWidth?: number;
  /** How much the threads sway at rest, from 0 to 0.4. @defaultValue 0.07 */
  sway?: number;
  /** How far the globe tips toward the viewer, in degrees, from -90 to 90. @defaultValue 24 */
  tilt?: number;
  /** How far it leans to the side, in degrees, from -90 to 90. @defaultValue -14 */
  angle?: number;
  /** How opaque the near side is, from 0 to 1. @defaultValue 0.9 */
  opacity?: number;
  /** How opaque the far side is, from 0 to 1. @defaultValue 0.12 */
  backOpacity?: number;
  /** How many waves a voice puts along a thread, from 1 to 16. @defaultValue 5 */
  waves?: number;
  /** How far a voice shakes the threads, from 0 to 1. @defaultValue 0.5 */
  pluck?: number;
  /** How readily a shaking thread takes the accent color, from 0 to 3. At 0 it never does. @defaultValue 1 */
  glow?: number;
  /** How much faster a full voice makes it move, as a multiple of its calm pace, from 0 to 12. @defaultValue 3.5 */
  stir?: number;
}

export const SPOOL_ORB_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  voice: false,
  sensitivity: 1,
  attack: 45,
  release: 220,
  lines: 34,
  lineWidth: 1.25,
  sway: 0.07,
  tilt: 24,
  angle: -14,
  opacity: 0.9,
  backOpacity: 0.12,
  waves: 5,
  pluck: 0.5,
  glow: 1,
  stir: 3.5,
};

/** How far the waves travel per second at `speed={1}`. */
const RATE = 0.7;
const DEPTHS = 6;
const STEPS = 132;

function spool(read: () => Required<Omit<SpoolOrbProps, keyof OrbProps | "color" | "accentColor">>) {
  let phase = 0;
  const xs = new Float32Array(STEPS + 1);
  const ys = new Float32Array(STEPS + 1);
  const zs = new Float32Array(STEPS + 1);
  return (ctx: CanvasRenderingContext2D, { dt, sound, colors: [ink, accent], width }: OrbFrame, r: number) => {
    const p = read();
    phase += dt * RATE * (1 + p.stir * sound.level);
    const lines = Math.max(3, Math.round(isSmall(width) ? p.lines * 0.4 : p.lines));
    const tilt = (p.tilt * Math.PI) / 180;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    ctx.rotate((p.angle * Math.PI) / 180);
    ctx.lineWidth = scaledLine(p.lineWidth, r);
    ctx.lineJoin = "round";
    for (let i = 0; i < lines; i++) {
      // Each latitude is a string tuned to one pitch: lows at the equator, highs at the poles.
      const lat = ((i + 0.5) / lines - 0.5) * Math.PI;
      const band = bandAt(sound.bands, Math.abs(lat) / (Math.PI / 2));
      const y0 = Math.sin(lat);
      const ring = Math.cos(lat);
      const waves = Math.round(p.waves + Math.abs(lat) * 2);
      const pluck = p.pluck * band * (0.35 + 0.65 * ring);
      const rest = p.sway * ring;
      for (let s = 0; s <= STEPS; s++) {
        const a = (s / STEPS) * Math.PI * 2;
        const wave = Math.sin(a * waves + phase * 2.2 + i * 1.7) * (0.6 + 0.4 * Math.sin(a * 2 - phase * 1.1 + i));
        const calm = Math.sin(a * 2 + phase + lat * 3);
        const out = ring * (1 + 0.22 * pluck * wave) + rest * 0.35 * calm;
        const y = y0 + pluck * wave * 0.5 + rest * calm * 0.6;
        const far = Math.hypot(out, y);
        const k = (far > 1 ? (1 + within(far - 1, REACH - 1)) / far : 1) * r;
        const z = Math.sin(a) * out;
        xs[s] = Math.cos(a) * out * k;
        ys[s] = -(y * ct - z * st) * k;
        zs[s] = y * st + z * ct;
      }
      const color = heat(ink, accent, band * p.glow);
      for (let d = 0; d < DEPTHS; d++) {
        const from = -1.5 + (3 * d) / DEPTHS;
        const to = from + 3 / DEPTHS;
        const front = (d + 0.5) / DEPTHS;
        ctx.beginPath();
        let open = false;
        for (let s = 0; s < STEPS; s++) {
          const z = (zs[s] + zs[s + 1]) / 2;
          if (z < from || z >= to) {
            open = false;
            continue;
          }
          if (!open) ctx.moveTo(xs[s], ys[s]);
          ctx.lineTo(xs[s + 1], ys[s + 1]);
          open = true;
        }
        ctx.strokeStyle = rgba(color, p.backOpacity + (p.opacity - p.backOpacity) * front ** 1.6);
        ctx.stroke();
      }
    }
  };
}

/** A globe of fine thread. It sways at rest, and a voice shakes each thread at its own pitch. */
export function SpoolOrb(props: SpoolOrbProps) {
  const { className, onVoiceChange, color, accentColor, speed, voice, sensitivity, attack, release, ...own } = withDefaults(SPOOL_ORB_DEFAULTS, props);
  return <CanvasOrb slot="spool-orb" {...{ className, onVoiceChange, speed, voice, sensitivity, attack, release }} colors={[color, accentColor]} props={own} create={spool} />;
}
