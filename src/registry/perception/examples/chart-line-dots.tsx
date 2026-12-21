"use client";

import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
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

/** A dot on every point: 8px across, with a 2px ring in the card color where lines cross. */
const dot = { r: 4, strokeWidth: 2, stroke: "var(--card)" };

/** The lines, inside the chart so they can read its motion and the legend's highlight. */
function Series() {
  const motion = useChartMotion("line");
  const { opacity } = useChartHighlight();
  return (
    <>
      <Line
        dataKey="desktop"
        type="natural"
        stroke="var(--color-desktop)"
        strokeWidth={2}
        dot={{ ...dot, fill: "var(--color-desktop)" }}
        activeDot={chartDot}
        style={{ opacity: opacity("desktop") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
      <Line
        dataKey="mobile"
        type="natural"
        stroke="var(--color-mobile)"
        strokeWidth={2}
        dot={{ ...dot, fill: "var(--color-mobile)" }}
        activeDot={chartDot}
        style={{ opacity: opacity("mobile") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
    </>
  );
}

export default function ChartLineDots() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>With dots</CardTitle>
        <CardDescription>A dot on every month, for data measured only at those points.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <LineChart accessibilityLayer data={data} margin={{ left: 12, right: 12, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Series />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
