"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  ChartBar,
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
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

/**
 * The bars, inside the chart so they can read its motion. A 2px card-colored edge parts the
 * segments, and only the top of each stack is round.
 */
function Bars() {
  const motion = useChartMotion("bar");
  return (
    <>
      <Bar dataKey="desktop" stackId="a" fill="var(--color-desktop)" stroke="var(--card)" strokeWidth={2} shape={<ChartBar square />} {...motion} />
      <Bar dataKey="mobile" stackId="a" fill="var(--color-mobile)" stroke="var(--card)" strokeWidth={2} shape={<ChartBar />} {...motion} />
    </>
  );
}

export default function ChartBarStacked() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Stacked</CardTitle>
        <CardDescription>Mobile on desktop, so each bar is the month&apos;s total.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bars />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
