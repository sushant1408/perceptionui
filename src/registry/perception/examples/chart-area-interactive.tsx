"use client";

import { useId, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  chartDot,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartHighlight,
  useChartMotion,
} from "@/registry/perception/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const start = Date.UTC(2026, 8, 23);

/** 90 days of visitors: a weekly rhythm on a slow climb, the same on the server and in the browser. */
const visitors = Array.from({ length: 90 }, (_, i) => {
  const weekday = 1 - 0.35 * Math.max(0, Math.cos(((i % 7) / 7) * Math.PI * 2));
  const trend = 160 + i * 2.4;
  return {
    date: day.format(new Date(start + i * 86_400_000)),
    desktop: Math.round(trend * weekday + 40 * Math.sin(i / 5)),
    mobile: Math.round(trend * 0.62 * (2 - weekday) + 30 * Math.cos(i / 4)),
  };
});

// Integer-like keys list in ascending order: 7, 30, 90.
const ranges = { "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days" } as const;
type Range = keyof typeof ranges;

const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig;

/** The areas, inside the chart so they can read its motion and the legend's highlight. */
function Series() {
  const motion = useChartMotion("area");
  const { opacity } = useChartHighlight();
  // Gradient ids are page-wide, so each chart makes its own.
  const id = useId();
  return (
    <>
      <defs>
        {(["desktop", "mobile"] as const).map((key) => (
          <linearGradient key={key} id={`${id}-${key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={0.4} />
            <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={0.02} />
          </linearGradient>
        ))}
      </defs>
      {(["mobile", "desktop"] as const).map((key) => (
        <Area
          key={key}
          dataKey={key}
          type="natural"
          stroke={`var(--color-${key})`}
          strokeWidth={2}
          fill={`url(#${id}-${key})`}
          style={{ opacity: opacity(key) }}
          className="transition-opacity duration-150 ease-out"
          activeDot={chartDot}
          {...motion}
        />
      ))}
    </>
  );
}

export default function ChartAreaInteractive() {
  const [range, setRange] = useState<Range>("90");
  // One array per range, so hovering doesn't hand the chart new data.
  const data = useMemo(() => visitors.slice(-Number(range)), [range]);
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Visitors</CardTitle>
        <CardDescription>Daily visitors to the docs, by device.</CardDescription>
        <CardAction>
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            value={[range]}
            onValueChange={(value: string[]) => value[0] && setRange(value[0] as Range)}
            aria-label="Range"
          >
            {(Object.keys(ranges) as Range[]).map((key) => (
              <ToggleGroupItem key={key} value={key} aria-label={ranges[key]}>
                {key}d
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <AreaChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} />
            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Series />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
