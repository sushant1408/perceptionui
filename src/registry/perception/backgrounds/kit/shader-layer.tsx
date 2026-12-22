import { useEffect, useRef } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { fitCanvas } from "./canvas";
import { type RGB, resolveColor } from "./colors";
import { runLoop } from "./loop";
import { trackPointer } from "./pointer";
import { createShader } from "./shader";

type ShaderColors = { color: string; accentColor: string; secondaryColor?: string };

/**
 * One fragment shader filling its parent behind content. Sets `u_res`, `u_time` (scaled by `speed`
 * and `rate`), `u_dpr` and `u_pointer` (the eased pointer in canvas pixels, far off-canvas when absent
 * or when `pointer` is off) and `u_present` (0 to 1, how present it is, so effects fade instead of
 * popping when it enters or leaves), plus whatever `uniforms` returns. Props are read every frame, so changing
 * one never restarts the canvas.
 */
export function ShaderLayer(props: {
  slot: string;
  fragment: string;
  uniforms: (colors: { color: RGB; accent: RGB; secondary: RGB }) => Record<string, number | readonly number[]>;
  colors: ShaderColors;
  rate: number;
  speed: number;
  pointer: boolean;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  const redraw = useRef<() => void>(null);
  useEffect(() => {
    latest.current = props;
    // A running loop picks new props up on its next frame; a still one (reduced motion) needs a draw.
    redraw.current?.();
  });
  const { fragment } = props;
  useEffect(() => {
    // Each mount draws on a canvas of its own. Unmounting loses the old one's context to free it, and
    // a lost context never comes back, so a remount (Strict Mode, or a hidden section shown again)
    // can't reuse that canvas.
    const canvas = document.createElement("canvas");
    canvas.className = "size-full";
    root.current!.append(canvas);
    const program = createShader(canvas, fragment);
    if (!program) return () => canvas.remove();
    const pointer = trackPointer(canvas);
    let dpr = 1;
    let resolved = { color: [0, 0, 0] as RGB, accent: [0, 0, 0] as RGB, secondary: [0, 0, 0] as RGB };
    let resolvedFor = "";
    const resolve = () => {
      const { color, accentColor, secondaryColor = accentColor } = latest.current.colors;
      resolvedFor = `${color}|${accentColor}|${secondaryColor}`;
      resolved = { color: resolveColor(canvas, color), accent: resolveColor(canvas, accentColor), secondary: resolveColor(canvas, secondaryColor) };
    };
    const loop = runLoop(root.current!, {
      speed: () => latest.current.speed,
      resize() {
        dpr = fitCanvas(canvas).dpr;
      },
      theme: resolve,
      frame(t, _dt, real) {
        const { colors, rate, pointer: tracks, uniforms } = latest.current;
        const { color, accentColor, secondaryColor = accentColor } = colors;
        if (`${color}|${accentColor}|${secondaryColor}` !== resolvedFor) resolve();
        pointer.ease(real, 8);
        const { sx, sy, on } = pointer.p;
        const here = tracks && on > 0.01;
        program.set("u_res", [canvas.width, canvas.height]);
        program.set("u_time", t * rate);
        program.set("u_dpr", dpr);
        program.set("u_pointer", here ? [sx * dpr, canvas.height - sy * dpr] : [-99999, -99999]);
        program.set("u_present", here ? on : 0);
        for (const [name, value] of Object.entries(uniforms(resolved))) program.set(name, value);
        program.draw();
      },
    });
    redraw.current = loop.redraw;
    return () => {
      redraw.current = null;
      loop.stop();
      pointer.dispose();
      program.dispose();
      canvas.remove();
    };
  }, [fragment]);
  return (
    <div ref={root} aria-hidden="true" data-slot={props.slot} className={cn("pointer-events-none absolute inset-0 overflow-hidden", props.className)} />
  );
}
