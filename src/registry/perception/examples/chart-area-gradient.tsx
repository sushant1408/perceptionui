"use client";

import { useId } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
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
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 173, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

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
            <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={0.5} />
            <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={0.05} />
          </linearGradient>
        ))}
      </defs>
      <Area
        dataKey="mobile"
        type="natural"
        stroke="var(--color-mobile)"
        strokeWidth={2}
        fill={`url(#${id}-mobile)`}
        fillOpacity={1}
        style={{ opacity: opacity("mobile") }}
        className="transition-opacity duration-150 ease-out"
        activeDot={chartDot}
        {...motion}
      />
      <Area
        dataKey="desktop"
        type="natural"
        stroke="var(--color-desktop)"
        strokeWidth={2}
        fill={`url(#${id}-desktop)`}
        fillOpacity={1}
        style={{ opacity: opacity("desktop") }}
        className="transition-opacity duration-150 ease-out"
        activeDot={chartDot}
        {...motion}
      />
    </>
  );
}

export default function ChartAreaGradient() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Gradient fill</CardTitle>
        <CardDescription>Each area fades out toward the baseline.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <AreaChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Series />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
