"use client";

import { rgba } from "../backgrounds/kit/rgba";
import { bandAt } from "./kit/bands";
import { CanvasOrb } from "./kit/orb-canvas";
import type { OrbFrame, OrbProps } from "./kit/orb-layer";
import { REACH, within } from "./kit/reach";
import type { OrbVoiceState } from "./kit/voice";

export type { OrbVoiceState };

export interface SliceOrbProps extends OrbProps {
  /** The color of the disc: any CSS color. @defaultValue "var(--foreground)" */
  color?: string;
  /** The color of the layer behind it. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How many bars the disc is cut into, from 1 to 24. @defaultValue 9 */
  bars?: number;
  /** The space between bars, in pixels, from 0 to 16. It shrinks on a small orb. @defaultValue 4 */
  gap?: number;
  /** How far the bars slide at rest, from 0 to 0.4. @defaultValue 0.05 */
  drift?: number;
  /** How far each bar trails the one above it, from 0 (together) to 3.1 (opposite). @defaultValue 0.7 */
  lag?: number;
  /** The angle of the cuts, in degrees, from -90 to 90. @defaultValue -14 */
  angle?: number;
  /** How far the layer behind slides the other way, from 0 to 2. @defaultValue 1 */
  echo?: number;
  /** How opaque the layer behind is, from 0 to 1. @defaultValue 1 */
  echoOpacity?: number;
  /** How far a voice slides the bars apart, from 0 to 1. @defaultValue 0.5 */
  slide?: number;
  /** How much a voice makes it grow, from 0 to 0.3. @defaultValue 0.04 */
  swell?: number;
}

export const SLICE_ORB_DEFAULTS = {
  color: "var(--foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  voice: false,
  sensitivity: 1,
  attack: 45,
  release: 220,
  bars: 9,
  gap: 4,
  drift: 0.05,
  lag: 0.7,
  angle: -14,
  echo: 1,
  echoOpacity: 1,
  slide: 0.5,
  swell: 0.04,
};

/** How far the bars' drift moves on per second at `speed={1}`. */
const RATE = 0.8;

function slice(read: () => Required<Omit<SliceOrbProps, keyof OrbProps | "color" | "accentColor">>) {
  let phase = 0;
  return (ctx: CanvasRenderingContext2D, { dt, sound, colors: [front, behind] }: OrbFrame, r: number) => {
    const p = read();
    phase += dt * RATE;
    const bars = Math.max(1, Math.round(p.bars));
    const R = r * (1 + p.swell * sound.level);
    const tall = (2 * R) / bars;
    const gap = Math.min(p.gap * (r / 130), tall * 0.8);
    ctx.rotate((p.angle * Math.PI) / 180);
    const cuts = Array.from({ length: bars }, (_, i) => {
      const top = Math.max(-R, -R + i * tall + (i ? gap / 2 : 0));
      const bottom = Math.min(R, -R + (i + 1) * tall - (i < bars - 1 ? gap / 2 : 0));
      // Lows in the middle, highs at the top and bottom, neighbors sliding opposite ways.
      const pitch = bars > 1 ? Math.abs(i / (bars - 1) - 0.5) * 2 : 0;
      const calm = Math.sin(phase + i * p.lag) * p.drift;
      const loud = bandAt(sound.bands, pitch * 0.9) * p.slide * Math.sin(i * 2.4 + phase * 0.5) * 1.25;
      // The room this bar has to slide before its far corner would leave the canvas.
      const inner = top < 0 && bottom > 0 ? 0 : Math.min(Math.abs(top), Math.abs(bottom));
      const outer = Math.max(Math.abs(top), Math.abs(bottom));
      const room = Math.sqrt(Math.max(0, (REACH * r) ** 2 - outer ** 2)) - Math.sqrt(Math.max(0, R * R - inner ** 2));
      return { from: Math.asin(Math.max(-1, top / R)), to: Math.asin(Math.min(1, bottom / R)), offset: (calm + loud) * R, room };
    });
    for (const [color, side, opacity] of [[behind, -p.echo, p.echoOpacity], [front, 1, 1]] as const) {
      ctx.fillStyle = rgba(color, opacity);
      for (const { from, to, offset, room } of cuts) {
        ctx.save();
        ctx.translate(within(offset * side, room), 0);
        ctx.beginPath();
        ctx.arc(0, 0, R, from, to);
        ctx.arc(0, 0, R, Math.PI - to, Math.PI - from);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  };
}

/** A flat disc cut into bars over a second layer. The bars drift at rest, and a voice slides them apart. */
export function SliceOrb(props: SliceOrbProps) {
  const { className, onVoiceChange, color, accentColor, speed, voice, sensitivity, attack, release, ...own } = { ...SLICE_ORB_DEFAULTS, ...props };
  return <CanvasOrb slot="slice-orb" {...{ className, onVoiceChange, speed, voice, sensitivity, attack, release }} colors={[color, accentColor]} props={own} create={slice} />;
}
