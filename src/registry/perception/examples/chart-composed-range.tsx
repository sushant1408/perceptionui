"use client";

import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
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

const data = [
  { day: "Mon", range: [118, 342], median: 196 },
  { day: "Tue", range: [124, 360], median: 204 },
  { day: "Wed", range: [110, 318], median: 188 },
  { day: "Thu", range: [132, 410], median: 226 },
  { day: "Fri", range: [140, 452], median: 241 },
  { day: "Sat", range: [102, 288], median: 172 },
  { day: "Sun", range: [98, 270], median: 165 },
];

const config = {
  range: { label: "Middle 80%", color: "var(--chart-2)" },
  median: { label: "Median", color: "var(--chart-1)" },
} satisfies ChartConfig;

// A no-break space, so Recharts never wraps the unit onto a line of its own.
const milliseconds = (value: number) => `${value}\u00a0ms`;

/** The band and the line, inside the chart so they can read its motion and the legend's highlight. */
function Series() {
  const motion = useChartMotion("area");
  const line = useChartMotion("line");
  const { opacity } = useChartHighlight();
  return (
    <>
      <Area
        dataKey="range"
        type="monotone"
        fill="var(--color-range)"
        fillOpacity={0.2}
        stroke="none"
        activeDot={false}
        style={{ opacity: opacity("range") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
      <Line
        dataKey="median"
        type="monotone"
        stroke="var(--color-median)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("median") }}
        className="transition-opacity duration-150 ease-out"
        {...line}
      />
    </>
  );
}

export default function ChartComposedRange() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Response time</CardTitle>
        <CardDescription>The median, inside the band where the middle 80% of requests fall.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <ComposedChart accessibilityLayer data={data} margin={{ right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickFormatter={milliseconds} tickLine={false} axisLine={false} tickMargin={4} width={60} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4 text-muted-foreground">
                      {config[name as keyof typeof config]?.label ?? name}
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {Array.isArray(value) ? `${value[0]} to ${value[1]} ms` : `${value} ms`}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Series />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
