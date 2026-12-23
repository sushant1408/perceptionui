import { useEffect, useRef } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { fitCanvas } from "../../backgrounds/kit/canvas";
import { type RGB, resolveColor } from "../../backgrounds/kit/colors";
import { runLoop } from "../../backgrounds/kit/loop";
import { createVoice, type OrbVoiceState, type Sound } from "./voice";

export interface OrbProps {
  /** Classes for the orb's box, which is the size of the orb at rest: `size-10` for an avatar. It swells a little past the box without moving the layout. */
  className?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** What it reacts to: `true` for the microphone, which asks for permission, or a `MediaStream` such as your assistant's voice. Turning it off releases the microphone. @defaultValue false */
  voice?: boolean | MediaStream;
  /** Called when its hearing changes: "off", "starting", "on", "blocked", "missing" or "unsupported". */
  onVoiceChange?: (state: OrbVoiceState) => void;
  /** How strongly it reacts, from 0.2 to 3. It already adapts to quiet and loud voices. @defaultValue 1 */
  sensitivity?: number;
  /** How quickly it rises to a sound, in milliseconds, from 5 to 400. @defaultValue 45 */
  attack?: number;
  /** How slowly it settles after a sound, in milliseconds, from 30 to 1200. @defaultValue 220 */
  release?: number;
}

/** What an orb hands its layer: the shared props with their defaults filled in, and its own in `props`. */
export type OrbLayerProps<P> = Required<Pick<OrbProps, "speed" | "voice" | "sensitivity" | "attack" | "release">> &
  Pick<OrbProps, "className" | "onVoiceChange"> & { slot: string; colors: string[]; props: P };

/** `dt` follows `speed` and is 0 with reduced motion. `real` is the unscaled frame time. `grow` scales the whole orb. Sizes are in CSS pixels. */
export type OrbFrame = { dt: number; grow: number; real: number; still: boolean; sound: Sound; colors: RGB[]; width: number; height: number; dpr: number };
export type OrbScene = { frame(frame: OrbFrame): void; dispose?(): void };

/** The orb at rest, as a share of its canvas. The rest is room to swell. */
export const RADIUS = 0.36;

const SILENT = new Float32Array(16);

/**
 * The box, the canvas and the hearing every orb shares. `setup` runs once per mount and `read`s the
 * latest props each frame, so changing a prop never restarts the drawing or asks for the microphone again.
 */
export function OrbLayer<P>(props: OrbLayerProps<P> & { setup: (canvas: HTMLCanvasElement, read: () => P) => OrbScene | null }) {
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  const redraw = useRef<() => void>(null);
  const ear = useRef<ReturnType<typeof createVoice>>(null);
  useEffect(() => {
    latest.current = props;
    // A running loop picks new props up on its next frame; a still one (reduced motion) needs a draw.
    redraw.current?.();
  });
  useEffect(() => {
    const host = root.current!;
    // A canvas per mount: unmounting a shader loses its context for good, so a remount can't reuse it.
    const canvas = document.createElement("canvas");
    canvas.className = "absolute -inset-[19.44%] size-[138.88%] max-w-none";
    host.append(canvas);
    let hearOn = () => {};
    const hearing = createVoice((state) => {
      hearOn();
      latest.current.onVoiceChange?.(state);
    });
    ear.current = hearing;
    const scene = latest.current.setup(canvas, () => latest.current.props);
    if (!scene)
      return () => {
        hearing.dispose();
        canvas.remove();
      };
    let size = { width: 0, height: 0, dpr: 1 };
    let colors: RGB[] = [];
    let colorsFor = "";
    let last = performance.now();
    const loop = runLoop(host, {
      speed: () => latest.current.speed,
      resize() {
        size = fitCanvas(canvas);
      },
      theme() {
        colorsFor = "";
      },
      frame(_t, dt, _real, still) {
        const now = performance.now();
        const real = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        const { colors: wanted } = latest.current;
        if (wanted.join("|") !== colorsFor) {
          colorsFor = wanted.join("|");
          colors = wanted.map((color) => resolveColor(host, color));
        }
        const heard = hearing.read(real, latest.current);
        // With reduced motion a voice only makes it swell, and gently.
        const sound = still ? { level: heard.level * 0.35, bands: SILENT } : heard;
        const grow = still ? 1 + sound.level * 0.2 : 1;
        scene.frame({ dt, grow, real, still, sound, colors, ...size });
      },
    });
    redraw.current = loop.redraw;
    // With reduced motion the loop draws single frames, so a voice has to ask for the ones it needs.
    // `redraw` does nothing while the loop is running. Off screen it waits, as the loop does.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pulse = 0;
    let seen = true;
    const beat = () => {
      loop.redraw();
      pulse = calm.matches && seen && !hearing.resting() ? requestAnimationFrame(beat) : 0;
    };
    hearOn = () => {
      if (!pulse && calm.matches) pulse = requestAnimationFrame(beat);
    };
    const onCalm = () => hearOn();
    calm.addEventListener("change", onCalm);
    const eye = new IntersectionObserver(([entry]) => {
      seen = entry?.isIntersecting ?? true;
      if (seen) hearOn();
    });
    eye.observe(host);
    return () => {
      redraw.current = null;
      hearOn = () => {};
      calm.removeEventListener("change", onCalm);
      eye.disconnect();
      cancelAnimationFrame(pulse);
      loop.stop();
      hearing.dispose();
      scene.dispose?.();
      canvas.remove();
    };
  }, []);
  const { voice } = props;
  useEffect(() => {
    if (voice) void ear.current!.start(voice);
    else ear.current!.stop();
  }, [voice]);
  return <div ref={root} aria-hidden="true" data-slot={props.slot} className={cn("pointer-events-none relative size-40", props.className)} />;
}
