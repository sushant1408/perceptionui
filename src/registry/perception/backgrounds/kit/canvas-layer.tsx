import { useEffect, useRef } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { fitCanvas } from "./canvas";
import { type RGB, resolveColor } from "./colors";
import { runLoop } from "./loop";

export type CanvasSize = { width: number; height: number; dpr: number };
export type SceneColors = { color: RGB; accent: RGB };

/** What a canvas background does each frame. Made once per mount; it reads the latest props through `read`. */
export type CanvasScene = {
  resize?(size: CanvasSize): void;
  /** `t` and `dt` follow `speed`; `real` is the unscaled frame time, for anything that answers the pointer. `still` is true with reduced motion, when no frame follows. */
  frame(t: number, dt: number, size: CanvasSize, colors: SceneColors, real: number, still: boolean): void;
  dispose?(): void;
};

/**
 * A Canvas 2D drawing filling its parent behind content. Clears and scales the canvas before each
 * frame and resolves the colors. `scene` is called once per mount, so changing a prop never restarts it.
 */
export function CanvasLayer<P>(props: {
  slot: string;
  className?: string;
  speed: number;
  colors: { color: string; accentColor: string };
  props: P;
  scene: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => P) => CanvasScene;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  const redraw = useRef<() => void>(null);
  useEffect(() => {
    latest.current = props;
    // A running loop picks new props up on its next frame; a still one (reduced motion) needs a draw.
    redraw.current?.();
  });
  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const scene = latest.current.scene(ctx, canvas, () => latest.current.props);
    let size: CanvasSize = { width: 0, height: 0, dpr: 1 };
    let colors: SceneColors = { color: [0, 0, 0], accent: [0, 0, 0] };
    let resolvedFor = "";
    const resolve = () => {
      const { color, accentColor } = latest.current.colors;
      resolvedFor = `${color}|${accentColor}`;
      colors = { color: resolveColor(canvas, color), accent: resolveColor(canvas, accentColor) };
    };
    const loop = runLoop(root.current!, {
      speed: () => latest.current.speed,
      resize() {
        size = fitCanvas(canvas);
        scene.resize?.(size);
      },
      theme: resolve,
      frame(t, dt, real, still) {
        const { color, accentColor } = latest.current.colors;
        if (`${color}|${accentColor}` !== resolvedFor) resolve();
        ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
        ctx.clearRect(0, 0, size.width, size.height);
        scene.frame(t, dt, size, colors, real, still);
      },
    });
    redraw.current = loop.redraw;
    return () => {
      redraw.current = null;
      loop.stop();
      scene.dispose?.();
    };
  }, []);
  return (
    <div ref={root} aria-hidden="true" data-slot={props.slot} className={cn("pointer-events-none absolute inset-0 overflow-hidden", props.className)}>
      <canvas ref={canvasRef} className="size-full" />
    </div>
  );
}
