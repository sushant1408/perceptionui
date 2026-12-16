import { LOGO } from "@/components/brand/logo-geometry";

/** The hero's depth grid. Values recorded in docs/superpowers/specs/2026-12-16-home-page-design.md. */
export const DEPTH_GRID = {
  /** Spacing between tile centres, px. */
  cell: 28,
  /** Side of each square layer, px. */
  tile: 8,
  /** Corner radius of each layer, px. */
  radius: 2,
  /** Distance at which the lift falls to 1/e, px. */
  reach: 120,
  /** Share of the remaining distance a tile covers each frame. */
  follow: 0.18,
} as const;

/** How far a tile lifts, from 1 under the pointer to nothing far away. */
export function lift(distance: number): number {
  return Math.exp(-((distance / DEPTH_GRID.reach) ** 2));
}

/** The offset between a tile's two layers at a given lift: the logo's own offset at full lift. */
export function separation(amount: number): number {
  return amount * DEPTH_GRID.tile * ((LOGO.back.x - LOGO.front.x) / LOGO.size);
}

/** One frame of easing toward the target; snaps when the rest would be invisible, so drawing can stop. */
export function ease(current: number, target: number): number {
  const next = current + (target - current) * DEPTH_GRID.follow;
  return Math.abs(target - next) < 0.001 ? target : next;
}
