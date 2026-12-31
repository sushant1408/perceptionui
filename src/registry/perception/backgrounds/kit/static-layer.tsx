import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** A drawing that never moves, filling its parent behind content. It is a size container, so shapes can scale with a hero or a card alike. */
export function StaticLayer(props: { slot: string; className?: string; background: string; flipX?: boolean; flipY?: boolean; children: ReactNode }) {
  const flip: CSSProperties = props.flipX || props.flipY ? { scale: `${props.flipX ? -1 : 1} ${props.flipY ? -1 : 1}` } : {};
  return (
    <div aria-hidden="true" data-slot={props.slot} className={cn("pointer-events-none absolute inset-0 overflow-hidden [container-type:size]", props.className)}>
      <div className="absolute inset-0 isolate" style={{ background: props.background, ...flip }}>
        {props.children}
      </div>
    </div>
  );
}

export const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1.6 0 0 0 -.3 1.6 0 0 0 -.3 1.6 0 0 0 -.3 0 0 0 0 1'/></filter><rect width='256' height='256' filter='url(#n)'/></svg>",
)}")`;

/**
 * Film grain over what the layer has drawn, or nothing at 0. It falls on the color by default;
 * `even` also covers a plain dark surface, where blending would leave it unseen.
 */
export function Grain({ amount, size, even = false }: { amount: number; size: number; even?: boolean }) {
  if (amount <= 0) return null;
  return (
    <div
      className={even ? "absolute inset-0" : "absolute inset-0 mix-blend-overlay"}
      style={{ backgroundImage: NOISE, backgroundSize: `${256 * size}px`, opacity: Number((even ? amount * 0.18 : amount).toFixed(3)) }}
    />
  );
}
