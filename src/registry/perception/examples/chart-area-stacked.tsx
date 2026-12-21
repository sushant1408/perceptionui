"use client";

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
  return (
    <>
      <Area
        dataKey="mobile"
        type="natural" stackId="a"
        stroke="var(--color-mobile)"
        strokeWidth={2}
        fill="var(--color-mobile)"
        fillOpacity={0.2}
        style={{ opacity: opacity("mobile") }}
        className="transition-opacity duration-150 ease-out"
        activeDot={chartDot}
        {...motion}
      />
      <Area
        dataKey="desktop"
        type="natural" stackId="a"
        stroke="var(--color-desktop)"
        strokeWidth={2}
        fill="var(--color-desktop)"
        fillOpacity={0.2}
        style={{ opacity: opacity("desktop") }}
        className="transition-opacity duration-150 ease-out"
        activeDot={chartDot}
        {...motion}
      />
    </>
  );
}

export default function ChartAreaStacked() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Stacked</CardTitle>
        <CardDescription>Mobile stacked on desktop, so the top edge is the total.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <AreaChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Series />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
