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

/** The bars, inside the chart so they can read its motion. */
function Bars() {
  const motion = useChartMotion("bar");
  return (
    <>
      <Bar dataKey="desktop" fill="var(--color-desktop)" shape={<ChartBar />} {...motion} />
      <Bar dataKey="mobile" fill="var(--color-mobile)" shape={<ChartBar series={1} />} {...motion} />
    </>
  );
}

export default function ChartBarDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Visitors</CardTitle>
        <CardDescription>Monthly visitors to the docs, by device.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <BarChart accessibilityLayer data={data} barGap={4}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip content={<ChartTooltipContent indicator="dashed" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bars />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
