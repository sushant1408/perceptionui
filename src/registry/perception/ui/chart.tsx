"use client";

import {
  Children,
  cloneElement,
  type ComponentProps,
  type ComponentType,
  createContext,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useId,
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
  /** The visitor asked for reduced motion: charts appear complete and never morph. */
  reduced: boolean;
  /** The entrance has played, so data changes morph instead. */
  entered: boolean;
  /** The series key a legend item is pointing at. */
  highlight: string | null;
  setHighlight: (key: string | null) => void;
  /** The category under the pointer, from the chart's tooltip. */
  activeIndex: number | null;
};

const ChartContext = createContext<ChartContextValue | null>(null);

function useChart() {
  const context = useContext(ChartContext);
  if (!context) throw new Error("useChart must be used inside a <ChartContainer>.");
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

type ChartHandlers = {
  onMouseMove?: (state: { activeTooltipIndex?: number | string | null }, event: unknown) => void;
  onMouseLeave?: (state: unknown, event: unknown) => void;
};

/**
 * Sizes a Recharts chart, themes it from `config` and holds its motion. The chart mounts when 35% of
 * the box is in view, so the entrance plays where it's seen; give the box a height or an aspect ratio.
 */
function ChartContainer({
  id,
  className,
  children,
  config,
  initialDimension = { width: 320, height: 200 },
  ...props
}: ComponentProps<"div"> & {
  config: ChartConfig;
  children: ReactElement;
  initialDimension?: { width: number; height: number };
}) {
  const uniqueId = useId();
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`;
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const reduced = useReducedMotion();
  const [entered] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const chart = Children.only(children);
  const own = chart.props as ChartHandlers;
  const tracked = isValidElement(chart)
    ? cloneElement(chart as ReactElement<ChartHandlers>, {
        onMouseMove: (state, event) => {
          const index = state?.activeTooltipIndex;
          setActiveIndex(index == null || index === "" ? null : Number(index));
          own.onMouseMove?.(state, event);
        },
        onMouseLeave: (state, event) => {
          setActiveIndex(null);
          own.onMouseLeave?.(state, event);
        },
      })
    : chart;

  const value = useMemo(
    () => ({ config, reduced, entered: entered || reduced, highlight, setHighlight, activeIndex }),
    [config, reduced, entered, highlight, activeIndex],
  );

  return (
    <ChartContext.Provider value={value}>
      <div
        ref={box}
        data-slot="chart"
        data-chart={chartId}
        className={cn(
          "flex aspect-video justify-center text-xs",
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-axis-tick_text]:tabular-nums [&_.recharts-polar-angle-axis-tick_text]:fill-muted-foreground",
          "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-muted-foreground/50 [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted-foreground/8",
          "[&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-radial-bar-background-sector]:fill-muted-foreground/10",
          "[&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden",
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        {seen ? <RechartsPrimitive.ResponsiveContainer initialDimension={initialDimension}>{tracked}</RechartsPrimitive.ResponsiveContainer> : null}
      </div>
    </ChartContext.Provider>
  );
}

const chartSelector = (id: string) => "[data-chart=" + id + "]";

/** Writes a `--color-<key>` variable for each series, per theme, scoped to one chart. */
function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorConfig = Object.entries(config).filter(([, item]) => item.theme ?? item.color);
  if (!colorConfig.length) return null;
  const css = Object.entries(THEMES)
    .map(([theme, prefix]) => {
      const lines = colorConfig.map(([key, item]) => {
        const color = item.theme?.[theme as keyof typeof THEMES] ?? item.color;
        return color ? `  --color-${key}: ${color};` : null;
      });
      return `${prefix} ${chartSelector(id)} {\n${lines.filter(Boolean).join("\n")}\n}`;
    })
    .join("\n");
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

/** Recharts' Tooltip, gliding between points unless the visitor asked for reduced motion. */
function ChartTooltip(props: ComponentProps<typeof RechartsPrimitive.Tooltip>) {
  const { reduced } = useChart();
  return (
    <RechartsPrimitive.Tooltip
      isAnimationActive={!reduced}
      animationDuration={CHART_MOTION.glide}
      animationEasing={CHART_MOTION.enter}
      {...props}
    />
  );
}

const numbers = new Intl.NumberFormat("en-US");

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
  ComponentProps<"div"> & {
    hideLabel?: boolean;
    hideIndicator?: boolean;
    indicator?: "line" | "dot" | "dashed";
    nameKey?: string;
    labelKey?: string;
  } & Omit<DefaultTooltipContentProps<TooltipValueType, number | string>, "accessibilityLayer">) {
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
                          {typeof item.value === "number" ? numbers.format(item.value) : String(item.value)}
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

/** The legend. Pointing at an item highlights its series and fades the others. */
function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: ComponentProps<"div"> & { hideIcon?: boolean; nameKey?: string } & DefaultLegendContentProps) {
  const { config, setHighlight } = useChart();
  if (!payload?.length) return null;
  return (
    <div
      data-slot="chart-legend"
      className={cn("flex min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-1.5", verticalAlign === "top" ? "pb-3" : "pt-3", className)}
    >
      {payload
        .filter((item) => item.type !== "none")
        .map((item, index) => {
          const key = `${nameKey ?? item.dataKey ?? "value"}`;
          const itemConfig = configFor(config, item, key);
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

/** The highlighted series, and the opacity a series should take: 1, or 0.3 while another is highlighted. */
function useChartHighlight() {
  const { highlight } = useChart();
  return {
    highlight,
    opacity: (key: string) => (highlight == null || highlight === key ? 1 : CHART_MOTION.dim),
  };
}

/** The config entry for a payload item, following `nameKey` or `labelKey` into the data when they name a field. */
function configFor(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== "object" || payload === null) return undefined;
  const inner =
    "payload" in payload && typeof payload.payload === "object" && payload.payload !== null ? payload.payload : undefined;
  let label = key;
  if (key in payload && typeof payload[key as keyof typeof payload] === "string") {
    label = payload[key as keyof typeof payload] as string;
  } else if (inner && key in inner && typeof inner[key as keyof typeof inner] === "string") {
    label = inner[key as keyof typeof inner] as string;
  }
  return label in config ? config[label] : config[key];
}

export {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
  useChart,
  useChartHighlight,
};
