import { Disc3, Loader, LoaderCircle, RefreshCcw, RefreshCw, RotateCcw, RotateCw, type LucideIcon } from "lucide-react";
import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/registry/perception/lib/utils";

export interface SpinnerOwnProps {
  /**
   * The look. `ring` turns; `arc` grows and shrinks as it turns; `ticks` fades eight spokes in turn;
   * `dots` and `bars` rise one after another; `pulse` sends out rings; `grid` fades in a wave. The
   * rest are Lucide icons that turn, the counter-clockwise ones backwards.
   * @remarks `"ring" | "arc" | "ticks" | "dots" | "bars" | "pulse" | "grid" | "refresh-cw" | "refresh-ccw" | "rotate-cw" | "rotate-ccw" | "loader" | "disc-3"`
   * @defaultValue "ring"
   */
  variant?:
    | "ring"
    | "arc"
    | "ticks"
    | "dots"
    | "bars"
    | "pulse"
    | "grid"
    | "refresh-cw"
    | "refresh-ccw"
    | "rotate-cw"
    | "rotate-ccw"
    | "loader"
    | "disc-3";
}

type SpinnerProps = SpinnerOwnProps & ComponentProps<"svg">;

/**
 * Offsets a part's cycle by `ms`, so the parts move one after another. A negative offset starts the
 * part mid-cycle; a positive one would show its resting style and then snap, unless that style is hidden.
 */
const after = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/** Scales and rises around a part's own centre rather than the spinner's. */
const ownCentre = "origin-center [transform-box:fill-box]";

function Arc() {
  return (
    <>
      <circle cx="12" cy="12" r="9" opacity="0.18" />
      <g className="origin-[12px_12px] animate-spinner-turn motion-reduce:animate-none">
        <circle
          cx="12"
          cy="12"
          r="9"
          pathLength="100"
          className="animate-spinner-arc [stroke-dasharray:1_100] motion-reduce:animate-none motion-reduce:[stroke-dasharray:30_100]"
        />
      </g>
    </>
  );
}

function Ticks() {
  return Array.from({ length: 8 }, (_, i) => (
    <line
      key={i}
      x1="12"
      y1="2.5"
      x2="12"
      y2="6.5"
      transform={`rotate(${i * 45} 12 12)`}
      className="animate-spinner-fade motion-reduce:[animation-duration:1600ms]"
      style={after((i - 8) * 100)}
    />
  ));
}

function Dots() {
  return [5, 12, 19].map((cx, i) => (
    <circle
      key={cx}
      cx={cx}
      cy="12"
      r="2.25"
      className={cn(ownCentre, "animate-spinner-dot motion-reduce:animate-spinner-dot-fade")}
      style={after(i * 140 - 900)}
    />
  ));
}

function Bars() {
  return [4.5, 10.5, 16.5].map((x, i) => (
    <rect
      key={x}
      x={x}
      y="5"
      width="3"
      height="14"
      rx="1.5"
      className={cn(ownCentre, "animate-spinner-bar motion-reduce:animate-none")}
      style={after(i * 120 - 900)}
    />
  ));
}

function Pulse() {
  return (
    <>
      {[0, 600].map((ms) => (
        <circle
          key={ms}
          data-ring=""
          cx="12"
          cy="12"
          r="3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          className={cn(ownCentre, "opacity-0 animate-spinner-pulse motion-reduce:animate-none")}
          style={after(ms)}
        />
      ))}
      <circle cx="12" cy="12" r="3.5" />
    </>
  );
}

function Grid() {
  return [3, 10, 17].flatMap((y, row) =>
    [3, 10, 17].map((x, column) => (
      <rect
        key={`${x}-${y}`}
        x={x}
        y={y}
        width="4"
        height="4"
        rx="1"
        className="animate-spinner-cell motion-reduce:[animation-duration:2200ms]"
        style={after((row + column) * 110 - 1100)}
      />
    )),
  );
}

/** Lucide icons that turn as a whole. Counter-clockwise arrows turn the way they point. */
const icons: Record<string, { Icon: LucideIcon; backwards?: boolean }> = {
  ring: { Icon: LoaderCircle },
  "refresh-cw": { Icon: RefreshCw },
  "refresh-ccw": { Icon: RefreshCcw, backwards: true },
  "rotate-cw": { Icon: RotateCw },
  "rotate-ccw": { Icon: RotateCcw, backwards: true },
  loader: { Icon: Loader },
  "disc-3": { Icon: Disc3 },
};

/** Line variants draw a 2px stroke; shape variants fill. Both use the text color. */
const looks = {
  arc: { draw: "stroke", Parts: Arc },
  ticks: { draw: "stroke", Parts: Ticks },
  dots: { draw: "fill", Parts: Dots },
  bars: { draw: "fill", Parts: Bars },
  pulse: { draw: "fill", Parts: Pulse },
  grid: { draw: "fill", Parts: Grid },
} as const;

/**
 * A loading indicator in the text color, 16px by default. Announced as "Loading"; with reduced
 * motion nothing turns or travels, and the variants that only fade keep fading, slower.
 */
function Spinner({ variant = "ring", className, ...props }: SpinnerProps) {
  const shared = {
    role: "status",
    "aria-label": "Loading",
    "data-slot": "spinner",
    "data-variant": variant,
  };

  if (variant in icons) {
    const { Icon, backwards } = icons[variant];
    return (
      <Icon
        {...shared}
        className={cn(
          "size-4 shrink-0 animate-spin [animation-duration:800ms] motion-reduce:animate-none",
          backwards && "[animation-direction:reverse]",
          className,
        )}
        {...props}
      />
    );
  }

  const { draw, Parts } = looks[variant as keyof typeof looks];
  return (
    <svg
      {...shared}
      viewBox="0 0 24 24"
      fill={draw === "fill" ? "currentColor" : "none"}
      stroke={draw === "stroke" ? "currentColor" : undefined}
      strokeWidth={draw === "stroke" ? 2 : undefined}
      strokeLinecap="round"
      className={cn("size-4 shrink-0", className)}
      {...props}
    >
      <Parts />
    </svg>
  );
}

export { Spinner };
