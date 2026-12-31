import type { Gradient } from "./model";

/** A point on the canvas, in pixels from its top left. */
export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
type Line = Pick<Gradient, "type" | "angle" | "centerX" | "centerY">;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Where a linear, radial or conic gradient is drawn from: the middle, or its own center. */
export const originOf = ({ type, centerX, centerY }: Line, { width, height }: Size): Point =>
  type === "linear" ? { x: width / 2, y: height / 2 } : { x: (centerX / 100) * width, y: (centerY / 100) * height };

/** The straight line stops sit on: a linear gradient's own, or a radial one's toward the corner it ends in. */
function reachOf(line: Line, size: Size) {
  const origin = originOf(line, size);
  if (line.type === "radial") {
    const corner = { x: origin.x > size.width / 2 ? 0 : size.width, y: origin.y > size.height / 2 ? 0 : size.height };
    return { from: origin, across: corner.x - origin.x, down: corner.y - origin.y };
  }
  const turn = radians(line.angle);
  const [across, down] = [Math.sin(turn), -Math.cos(turn)];
  const length = Math.abs(size.width * across) + Math.abs(size.height * down);
  return { from: { x: origin.x - (across * length) / 2, y: origin.y - (down * length) / 2 }, across: across * length, down: down * length };
}

/** A conic gradient's stops sit on a ring that widens as it turns, so its start and end never overlap. */
const ringAt = (share: number, { width, height }: Size) => Math.min(width, height) * (0.24 + 0.12 * share);

/** Where a stop's handle goes. */
export function pointOfStop(line: Line, stop: number, size: Size): Point {
  const share = stop / 100;
  if (line.type === "conic") {
    const origin = originOf(line, size);
    const turn = radians(line.angle + share * 360);
    const ring = ringAt(share, size);
    return { x: origin.x + Math.sin(turn) * ring, y: origin.y - Math.cos(turn) * ring };
  }
  const { from, across, down } = reachOf(line, size);
  return { x: from.x + across * share, y: from.y + down * share };
}

/** The stop nearest a point. Around a conic gradient it stays on the side of the seam it was `last` on. */
export function stopAtPoint(line: Line, point: Point, size: Size, last: number): number {
  let share: number;
  if (line.type === "conic") {
    const turned = (angleTo(line, point, size) - line.angle) / 360;
    share = turned - Math.round(turned - last / 100);
  } else {
    const { from, across, down } = reachOf(line, size);
    share = ((point.x - from.x) * across + (point.y - from.y) * down) / (across ** 2 + down ** 2);
  }
  return Math.round(Math.min(1, Math.max(0, share)) * 100);
}

/** Which way a point is from the origin, in degrees clockwise from the top. */
export function angleTo(line: Line, point: Point, size: Size) {
  const origin = originOf(line, size);
  return ((Math.atan2(point.x - origin.x, origin.y - point.y) * 180) / Math.PI + 360) % 360;
}

/** Where the grip that turns the gradient goes: ahead of a conic one's start, and to the side of a linear one's line, clear of its stops. */
export function pointOfTurn(line: Line, size: Size): Point {
  const origin = originOf(line, size);
  const turn = radians(line.type === "linear" ? line.angle + 90 : line.angle);
  const reach = Math.min(size.width, size.height) * (line.type === "linear" ? 0.26 : 0.13);
  return { x: origin.x + Math.sin(turn) * reach, y: origin.y - Math.cos(turn) * reach };
}

/** The angle a turning grip at a point asks for, settling on the eighths of a turn. */
export function turnAtPoint(line: Line, point: Point, size: Size) {
  const angle = (angleTo(line, point, size) - (line.type === "linear" ? 90 : 0) + 360) % 360;
  const eighth = Math.round(angle / 45) * 45;
  return (Math.abs(angle - eighth) < 3 ? eighth : Math.round(angle)) % 360;
}

/** The line the stops sit on, as an SVG path. */
export function pathOf(line: Line, size: Size) {
  const steps = line.type === "conic" ? 72 : 1;
  return Array.from({ length: steps + 1 }, (_, index) => {
    const { x, y } = pointOfStop(line, (index / steps) * 100, size);
    return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join("");
}

/** The gradient seen in a mirror, across (`x`) or down (`y`). */
export function flipped<G extends Gradient>(gradient: G, axis: "x" | "y"): G {
  const { type, angle, centerX, centerY, pools } = gradient;
  if (type === "mesh") return { ...gradient, pools: pools.map((pool) => ({ ...pool, [axis]: 100 - pool[axis] })) };
  return {
    ...gradient,
    angle: ((axis === "x" ? -angle : 180 - angle) + 360) % 360,
    ...(axis === "x" ? { centerX: 100 - centerX } : { centerY: 100 - centerY }),
    // A mirror also reverses which way around it goes.
    pools: type === "conic" ? pools.map((pool) => ({ ...pool, stop: 100 - pool.stop })) : pools,
  };
}
