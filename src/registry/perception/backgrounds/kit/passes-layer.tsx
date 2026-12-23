import { useEffect, useRef } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { fitCanvas } from "./canvas";
import { type RGB, resolveColor } from "./colors";
import { runLoop } from "./loop";
import { type Passes, createPasses } from "./passes";

export type PassesSize = { width: number; height: number; dpr: number };
export type PassesColors = { color: RGB; accent: RGB; secondary: RGB };

/** What a multi-pass background does each frame. Made once per mount; it reads the latest props through `read`. */
export type PassesScene = {
  /** Called before the first frame, and when the width or height changes. */
  resize(size: PassesSize): void;
  /** `t` and `dt` follow `speed`; `real` is the unscaled frame time, for what answers the pointer. `still` is true with reduced motion, when no frame follows. */
  frame(t: number, dt: number, size: PassesSize, colors: PassesColors, real: number, still: boolean): void;
  dispose?(): void;
};

/** Shader passes filling their parent behind content. `scene` is called once per mount, so changing a prop never restarts it. */
export function PassesLayer<P>(props: {
  slot: string;
  className?: string;
  speed: number;
  colors: { color: string; accentColor: string; secondaryColor?: string };
  props: P;
  scene: (passes: Passes, canvas: HTMLCanvasElement, read: () => P) => PassesScene;
}) {
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  const redraw = useRef<() => void>(null);
  useEffect(() => {
    latest.current = props;
    // A running loop picks new props up on its next frame; a still one (reduced motion) needs a draw.
    redraw.current?.();
  });
  useEffect(() => {
    // Each mount draws on a canvas of its own: unmounting loses the old one's context to free it, and
    // a lost context never comes back.
    const canvas = document.createElement("canvas");
    canvas.className = "size-full";
    root.current!.append(canvas);
    const passes = createPasses(canvas);
    if (!passes) return () => canvas.remove();
    const scene = latest.current.scene(passes, canvas, () => latest.current.props);
    let size: PassesSize = { width: -1, height: -1, dpr: 1 };
    let resolved: PassesColors = { color: [0, 0, 0], accent: [0, 0, 0], secondary: [0, 0, 0] };
    let resolvedFor = "";
    const named = () => {
      const { color, accentColor, secondaryColor = accentColor } = latest.current.colors;
      return [color, accentColor, secondaryColor];
    };
    const resolve = () => {
      const [color, accent, secondary] = named();
      resolvedFor = `${color}|${accent}|${secondary}`;
      resolved = { color: resolveColor(canvas, color), accent: resolveColor(canvas, accent), secondary: resolveColor(canvas, secondary) };
    };
    const loop = runLoop(root.current!, {
      speed: () => latest.current.speed,
      resize() {
        const { width, height } = size;
        size = fitCanvas(canvas);
        if (size.width !== width || size.height !== height) scene.resize(size);
      },
      theme: resolve,
      frame(t, dt, real, still) {
        if (named().join("|") !== resolvedFor) resolve();
        scene.frame(t, dt, size, resolved, real, still);
      },
    });
    redraw.current = loop.redraw;
    return () => {
      redraw.current = null;
      loop.stop();
      scene.dispose?.();
      passes.dispose();
      canvas.remove();
    };
  }, []);
  return (
    <div ref={root} aria-hidden="true" data-slot={props.slot} className={cn("pointer-events-none absolute inset-0 overflow-hidden", props.className)} />
  );
}
