"use client";

import {
  useCallback,
  type ComponentProps,
  type ComponentType,
  createContext,
  type CSSProperties,
  isValidElement,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as RechartsPrimitive from "recharts";
import type { DefaultLegendContentProps, DefaultTooltipContentProps, TooltipValueType } from "recharts";
import { cn } from "@/registry/perception/lib/utils";

/** The Sweep motion: one entrance, then data changes morph. Easings are Recharts strings, no spaces. */
export const CHART_MOTION = {
  entrance: 1100,
  stagger: 45,
  /** The longest the stagger spreads, so a long series sweeps in as fast as a 13-bar one. */
  sweep: 540,
  groupOffset: 22,
  morph: 600,
  glide: 220,
  fade: 150,
  dim: 0.3,
  enter: "cubic-bezier(0.32,0.72,0,1)",
  draw: "cubic-bezier(0.23,1,0.32,1)",
} as const;

// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = Record<
  string,
  { label?: ReactNode; icon?: ComponentType } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
>;

type ChartContextValue = {
  config: ChartConfig;
  /** The entrance has played. */
  entered: boolean;
  /** The delay between neighboring bars as they rise: 45ms, or less for a long series. */
  step: number;
  /** The series key a legend item is pointing at. */
  highlight: string | null;
  setHighlight: (key: string | null) => void;
};

/**
 * Kept apart from the rest because series read it, and Recharts redraws a pie, radial or radar from
 * scratch whenever its series re-renders: the entrance ending or a legend hover mustn't cause one.
 */
type ChartMotionValue = {
  /** The visitor asked for reduced motion: charts appear complete and never morph. */
  reduced: boolean;
  /** The data has changed since the entrance, so series morph to it. */
  morphing: boolean;
};

const ChartContext = createContext<ChartContextValue | null>(null);
const ChartMotionContext = createContext<ChartMotionValue | null>(null);

function useChart() {
  const context = useContext(ChartContext);
  if (!context) throw new Error("useChart must be used inside a <ChartContainer>.");
  return context;
}

function useMotion() {
  const context = useContext(ChartMotionContext);
  if (!context) throw new Error("useChartMotion must be used inside a <ChartContainer>.");
  return context;
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);

const noSubscribe = () => () => {};

/** In view enough for the entrance: 35% of the box, or, for a box too tall for that, 35% of the screen. */
const inView = (entry: IntersectionObserverEntry) =>
  entry.isIntersecting &&
  (entry.intersectionRatio >= 0.35 || (entry.rootBounds != null && entry.intersectionRect.height >= 0.35 * entry.rootBounds.height));

export interface ChartContainerOwnProps {
  /** Each series' label, color (or `theme` colors) and icon, by its data key. */
  config: ChartConfig;
  /** The size the chart draws at before the box is measured. */
  initialDimension?: { width: number; height: number };
}

/**
 * Sizes a Recharts chart, themes it from `config` and holds its motion. The chart mounts when 35% of
 * the box is in view, so the entrance plays where it's seen; give the box a height or an aspect ratio.
 */
function ChartContainer({
  id,
  ref,
  className,
  children,
  config,
  initialDimension = { width: 320, height: 200 },
  ...props
}: ComponentProps<"div"> & ChartContainerOwnProps) {
  const uniqueId = useId();
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`;
  const box = useRef<HTMLDivElement>(null);
  // Your ref gets the box too: the chart still needs it to know when it's in view.
  const setBox = useCallback(
    (node: HTMLDivElement | null) => {
      box.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const [inViewOnce, setSeen] = useState(false);
  // Without IntersectionObserver (jsdom, old browsers) the chart shows at once.
  const noObserver = useSyncExternalStore(noSubscribe, () => typeof IntersectionObserver === "undefined", () => false);
  const seen = inViewOnce || noObserver;
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);

  useEffect(() => {
    if (noObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some(inView)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      // Steps up to 35%, so a box too tall to reach it still reports its progress.
      { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35] },
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, [noObserver]);

  const data = isValidElement<{ data?: unknown[] }>(children) ? children.props.data : undefined;
  // The bars' stagger lengthens the entrance by one step per category; long series take smaller steps.
  const categories = data?.length ?? 0;
  const step = categories > 1 ? Math.min(CHART_MOTION.stagger, CHART_MOTION.sweep / (categories - 1)) : CHART_MOTION.stagger;

  // Series switch to the morph timing in the render that brings new data, never on their own:
  // Recharts replays an animation whose timing changes, and starts a fresh one for new data.
  const [morphing, setMorphing] = useState(false);
  const [lastData, setLastData] = useState(data);
  if (data !== lastData) {
    setLastData(data);
    if (entered && !morphing) setMorphing(true);
  }

  useEffect(() => {
    if (!seen || entered) return;
    const timer = setTimeout(() => setEntered(true), CHART_MOTION.entrance + step * categories + 80);
    return () => clearTimeout(timer);
  }, [seen, entered, categories, step]);

  const value = useMemo(() => ({ config, entered: entered || reduced, step, highlight, setHighlight }), [config, reduced, entered, step, highlight]);
  const motion = useMemo(() => ({ reduced, morphing }), [reduced, morphing]);

  return (
    <ChartContext.Provider value={value}>
     <ChartMotionContext.Provider value={motion}>
      <div
        ref={setBox}
        data-slot="chart"
        data-chart={chartId}
        data-entered={entered || reduced ? "" : undefined}
        // The chart's style fades every slice, ring, radar shape, funnel step and scatter point of another series.
        data-highlight={highlight ?? undefined}
        className={cn(
          "flex aspect-video justify-center rounded-lg text-xs",
          // The chart is focusable for keyboard reading: its focus lights the box's edge.
          "outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out has-[:focus-visible]:outline-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/20",
          // Labels wait for the entrance, so they never float over bars still rising.
          "[&_.recharts-label-list]:transition-opacity [&_.recharts-label-list]:duration-150 [&:not([data-entered])_.recharts-label-list]:opacity-0 [&_.recharts-label-list_text:not([class*='fill-'])]:fill-foreground!",
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-axis-tick_text]:tabular-nums [&_.recharts-polar-angle-axis-tick_text]:fill-muted-foreground",
          "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-muted-foreground/50 [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted-foreground/8 [&_.recharts-rectangle.recharts-tooltip-cursor]:stroke-transparent",
          "[&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-radial-bar-background-sector]:fill-muted-foreground/10",
          "[&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden",
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        {seen && children ? <RechartsPrimitive.ResponsiveContainer initialDimension={initialDimension}>{children}</RechartsPrimitive.ResponsiveContainer> : null}
      </div>
     </ChartMotionContext.Provider>
    </ChartContext.Provider>
  );
}

const chartSelector = (id: string) => "[data-chart=" + id + "]";
const attribute = (name: string, value: string) => "[" + name + '="' + value + '"]';

/**
 * Writes a `--color-<key>` variable for each series, per theme, scoped to one chart, and the fades of
 * slices, rings, radar shapes, funnel steps and scatter points. Those are styles, not props: a prop
 * change would make Recharts redraw the shapes from scratch, so no fade could play. A shape is matched
 * to its series by its fill.
 */
function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const chart = chartSelector(id);
  const colorConfig = Object.entries(config).filter(([, item]) => item.theme ?? item.color);
  const colors = colorConfig.length
    ? Object.entries(THEMES).map(([theme, prefix]) => {
        const lines = colorConfig.map(([key, item]) => {
          const color = item.theme?.[theme as keyof typeof THEMES] ?? item.color;
          return color ? `  --color-${key}: ${color};` : null;
        });
        return `${prefix} ${chart} {\n${lines.filter(Boolean).join("\n")}\n}`;
      })
    : [];
  const slice = ".recharts-sector:not(.recharts-radial-bar-background-sector)";
  const fades = [
    `:where(${chart} .recharts-sector) { transition: opacity 150ms ease-out; }`,
    `:where(${chart} .recharts-polygon) { transition: fill-opacity 150ms ease-out, stroke-opacity 150ms ease-out; }`,
    `:where(${chart} .recharts-trapezoid) { transition: opacity 150ms ease-out; }`,
    `:where(${chart} .recharts-scatter-symbol) { transition: opacity 150ms ease-out; }`,
    `@media (hover: hover) {\n  ${chart} .recharts-surface:has(${slice}:hover) .recharts-sector:not(:hover):not(.recharts-radial-bar-background-sector) { opacity: ${CHART_MOTION.dim}; }\n  ${chart} .recharts-surface:has(.recharts-trapezoid:hover) .recharts-trapezoid:not(:hover) { opacity: ${CHART_MOTION.dim}; }\n}`,
    ...Object.keys(config).flatMap((key) => {
      const pointed = chart + attribute("data-highlight", key);
      const fill = attribute("fill", `var(--color-${key})`);
      return [
        `${pointed} .recharts-sector:not(${fill}):not(.recharts-radial-bar-background-sector) { opacity: ${CHART_MOTION.dim}; }`,
        `${pointed} .recharts-polygon:not(${fill}) { fill-opacity: 0.03; stroke-opacity: ${CHART_MOTION.dim}; }`,
        `${pointed} .recharts-trapezoid:not(${fill}) { opacity: ${CHART_MOTION.dim}; }`,
        `${pointed} .recharts-scatter-symbol:not(:has(${fill})) { opacity: ${CHART_MOTION.dim}; }`,
      ];
    }),
  ];
  return <style dangerouslySetInnerHTML={{ __html: [...colors, ...fades].join("\n") }} />;
}

/** Recharts' Tooltip, gliding between points unless the visitor asked for reduced motion. */
function ChartTooltip(props: ComponentProps<typeof RechartsPrimitive.Tooltip>) {
  const reduced = useContext(ChartMotionContext)?.reduced ?? false;
  return (
    <RechartsPrimitive.Tooltip
      isAnimationActive={!reduced}
      animationDuration={CHART_MOTION.glide}
      animationEasing={CHART_MOTION.enter}
      {...props}
    />
  );
}

export interface ChartTooltipContentOwnProps {
  /** The swatch beside each value. */
  indicator?: "dot" | "line" | "dashed";
  /** Leaves out the label above the values. */
  hideLabel?: boolean;
  /** Leaves out the swatches. */
  hideIndicator?: boolean;
  /** The data field that names each value's series in the config, in place of its data key. */
  nameKey?: string;
  /** The data field that names the label in the config. */
  labelKey?: string;
}

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: ComponentProps<typeof RechartsPrimitive.Tooltip> &
  ComponentProps<"div"> &
  ChartTooltipContentOwnProps &
  Omit<DefaultTooltipContentProps<TooltipValueType, number | string>, "accessibilityLayer">) {
  const { config } = useChart();

  const tooltipLabel = useMemo(() => {
    if (hideLabel || !payload?.length) return null;
    const [item] = payload;
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? "value"}`;
    const itemConfig = configFor(config, item, key);
    const value = !labelKey && typeof label === "string" ? (config[label]?.label ?? label) : itemConfig?.label;
    if (labelFormatter) return <div className={cn("font-medium", labelClassName)}>{labelFormatter(value, payload)}</div>;
    if (!value) return null;
    return <div className={cn("font-medium", labelClassName)}>{value}</div>;
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey]);

  if (!active || !payload?.length) return null;

  const nestLabel = payload.length === 1 && indicator !== "dot";

  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        "grid min-w-32 items-start gap-1.5 rounded-lg bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-[0_0_0_1px_var(--border),0_8px_24px_-8px_oklch(0_0_0/0.3)]",
        className,
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`;
            const itemConfig = configFor(config, item, key);
            const indicatorColor = color ?? (item.payload as { fill?: string } | undefined)?.fill ?? item.color;
            return (
              <div
                key={index}
                className={cn(
                  "flex w-full flex-wrap items-stretch gap-2 [&>svg]:size-2.5 [&>svg]:text-muted-foreground",
                  indicator === "dot" && "items-center",
                )}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          data-slot="chart-tooltip-indicator"
                          className={cn("shrink-0 rounded-[2px] border-(--indicator) bg-(--indicator)", {
                            "size-2.5": indicator === "dot",
                            "w-1": indicator === "line",
                            "w-0 border-[1.5px] border-dashed bg-transparent": indicator === "dashed",
                            "my-0.5": nestLabel && indicator === "dashed",
                          })}
                          style={{ "--indicator": indicatorColor } as CSSProperties}
                        />
                      )
                    )}
                    <div className={cn("flex flex-1 justify-between gap-3 leading-none", nestLabel ? "items-end" : "items-center")}>
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">{itemConfig?.label ?? item.name}</span>
                      </div>
                      {item.value != null && (
                        <span className="font-mono font-medium whitespace-nowrap text-foreground tabular-nums">
                          {typeof item.value === "number" ? item.value.toLocaleString() : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

const ChartLegend = RechartsPrimitive.Legend;

export interface ChartLegendContentOwnProps {
  /** Shows a color swatch even where the config gives the series an icon. */
  hideIcon?: boolean;
  /** The data field that names each item in the config, such as a pie's `browser`. */
  nameKey?: string;
}

/** The legend. Pointing at an item highlights its series and fades the others. */
function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: ComponentProps<"div"> & ChartLegendContentOwnProps & DefaultLegendContentProps) {
  const { config, setHighlight } = useChart();
  if (!payload?.length) return null;
  // Recharts sorts legend items by name; the config's order is the one its colors follow.
  const order = Object.keys(config);
  const items = payload
    .filter((item) => item.type !== "none")
    .map((item) => ({ item, key: configKeyFor(config, item, `${nameKey ?? item.dataKey ?? "value"}`) }))
    .sort((a, b) => (order.indexOf(a.key) + 1 || order.length + 1) - (order.indexOf(b.key) + 1 || order.length + 1));
  return (
    <div
      data-slot="chart-legend"
      className={cn("flex min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-1.5", verticalAlign === "top" ? "pb-3" : "pt-3", className)}
    >
      {items.map(({ item, key }, index) => {
          const itemConfig = config[key];
          const name = typeof itemConfig?.label === "string" ? itemConfig.label : undefined;
          return (
            <div
              key={index}
              data-slot="chart-legend-item"
              className="flex min-w-0 items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground"
              onPointerEnter={() => setHighlight(key)}
              onPointerLeave={() => setHighlight(null)}
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div className="size-2 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} />
              )}
              <span className="truncate" title={name}>
                {itemConfig?.label}
              </span>
            </div>
          );
        })}
    </div>
  );
}

export type ChartKind = "line" | "area" | "bar" | "pie" | "radar" | "radial" | "scatter" | "funnel";

/**
 * Animation props for a series, to spread onto it: the entrance while it plays (lines and areas draw,
 * pies sweep, radars and funnel steps grow, scatter points swell), then a 600ms morph for data changes. Bars rise through `ChartBar` instead.
 */
function useChartMotion(kind: ChartKind): {
  isAnimationActive: boolean;
  animationDuration?: number;
  animationEasing?: ComponentProps<typeof RechartsPrimitive.Line>["animationEasing"];
  animationBegin?: number;
} {
  const { reduced, morphing } = useMotion();
  if (reduced) return { isAnimationActive: false };
  if (morphing) return { isAnimationActive: true, animationDuration: CHART_MOTION.morph, animationEasing: CHART_MOTION.enter, animationBegin: 0 };
  if (kind === "bar") return { isAnimationActive: false };
  return {
    isAnimationActive: true,
    animationDuration: CHART_MOTION.entrance,
    animationEasing: kind === "line" || kind === "area" ? CHART_MOTION.draw : CHART_MOTION.enter,
    // Recharts waits 400ms before a pie's sweep; the entrance starts at once.
    animationBegin: 0,
  };
}

export interface ChartBarOwnProps {
  /** The series' place in a group of bars, from 0, so the second rises just after the first. */
  series?: number;
  /** A segment inside a stack: no rounded corners, so only the stack's far end is round. */
  square?: boolean;
}

type ChartBarProps = ComponentProps<typeof RechartsPrimitive.Rectangle> &
  ChartBarOwnProps & {
    /** The category, from Recharts. */
    index?: number;
    /** The bar's baseline, from Recharts. */
    stackedBarStart?: number;
    /** The bar's data row, from Recharts. */
    payload?: unknown;
    /** The bar's series, from Recharts. */
    dataKey?: unknown;
  };

/**
 * A bar for `shape={<ChartBar />}`: rounded on the end away from its baseline, rising once from that
 * baseline in a left-to-right stagger, and fading while another category or series is pointed at.
 */
function ChartBar({ index = 0, series, square, stackedBarStart, payload, dataKey, ...props }: ChartBarProps) {
  const { entered, step, highlight } = useChart();
  const { reduced } = useMotion();
  // Recharts spreads the data row into these props too, so a row's own `series` or `square` field
  // lands here when the bar doesn't set one: only a number and `true` count.
  const place = typeof series === "number" && Number.isFinite(series) ? series : 0;
  const flat = square === true;
  // The tooltip's points, whether the pointer, a finger or the arrow keys chose them.
  const active = RechartsPrimitive.useActiveTooltipDataPoints();
  const pointed = active != null && active.length > 0 && !active.includes(payload);
  const other = highlight != null && highlight !== String(dataKey);
  const sideways = RechartsPrimitive.useChartLayout() === "vertical";
  const group = useRef<SVGGElement>(null);
  const rise = useRef(!entered && !reduced);
  const { x = 0, y = 0, width = 0, height = 0 } = props;
  // Recharts mirrors the corners of a bar with a negative length, so this rounds the far end either way.
  const radius: [number, number, number, number] = flat ? [0, 0, 0, 0] : sideways ? [0, 4, 4, 0] : [4, 4, 0, 0];
  const origin = sideways ? `${stackedBarStart ?? x}px ${y + height / 2}px` : `${x + width / 2}px ${stackedBarStart ?? y + height}px`;

  useLayoutEffect(() => {
    if (!rise.current) return;
    rise.current = false;
    const axis = sideways ? "scaleX" : "scaleY";
    // Not every environment has element.animate (jsdom); the bar then simply appears.
    group.current?.animate?.([{ transform: `${axis}(0)` }, { transform: `${axis}(1)` }], {
      duration: CHART_MOTION.entrance,
      delay: index * step + place * CHART_MOTION.groupOffset,
      easing: CHART_MOTION.enter,
      fill: "backwards",
    });
  }, [sideways, index, place, step]);

  return (
    <g
      ref={group}
      data-slot="chart-bar"
      data-radius={radius.join(",")}
      data-series={String(dataKey)}
      opacity={pointed || other ? CHART_MOTION.dim : 1}
      className="transition-opacity duration-150 ease-out"
      style={{ transformOrigin: origin }}
    >
      <RechartsPrimitive.Rectangle {...props} radius={radius} />
    </g>
  );
}

/** Props for a series' `activeDot`: 8px across with a 2px ring in the card color, popping in. */
const chartDot = {
  r: 4,
  strokeWidth: 2,
  stroke: "var(--card)",
  className: "transition-[r] duration-160 ease-out starting:[r:0] motion-reduce:transition-none",
};

/** The highlighted series, and the opacity a series should take: 1, or 0.3 while another is highlighted. */
function useChartHighlight() {
  const { highlight } = useChart();
  return {
    highlight,
    opacity: (key: string) => (highlight == null || highlight === key ? 1 : CHART_MOTION.dim),
  };
}

/**
 * The config key for a payload item. `key` names a series, or, through `nameKey` or `labelKey`, a field
 * of the data whose value is the key (a pie's `browser: "chrome"`).
 */
function configKeyFor(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== "object" || payload === null) return key;
  const inner =
    "payload" in payload && typeof payload.payload === "object" && payload.payload !== null ? payload.payload : undefined;
  let label = key;
  if (key in payload && typeof payload[key as keyof typeof payload] === "string") {
    label = payload[key as keyof typeof payload] as string;
  } else if (inner && key in inner && typeof inner[key as keyof typeof inner] === "string") {
    label = inner[key as keyof typeof inner] as string;
  }
  return label in config ? label : key;
}

/** The config entry for a payload item. */
function configFor(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== "object" || payload === null) return undefined;
  return config[configKeyFor(config, payload, key)];
}

export {
  ChartBar,
  chartDot,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
  useChart,
  useChartHighlight,
  useChartMotion,
};
