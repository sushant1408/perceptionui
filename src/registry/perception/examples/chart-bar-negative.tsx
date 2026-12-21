"use client";

import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { ChartBar, type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent, useChartMotion } from "@/registry/perception/ui/chart";

const data = [
  { month: "January", change: 186 },
  { month: "February", change: 205 },
  { month: "March", change: -207 },
  { month: "April", change: 173 },
  { month: "May", change: -109 },
  { month: "June", change: 214 },
];

const config = {
  change: { label: "Change", color: "var(--chart-1)" },
} satisfies ChartConfig;

/** The bars, inside the chart so they can read its motion. Drops take the second color. */
function Bars() {
  const motion = useChartMotion("bar");
  return (
    <Bar dataKey="change" shape={<ChartBar />} {...motion}>
      {data.map((row) => (
        <Cell key={row.month} fill={row.change < 0 ? "var(--chart-4)" : "var(--color-change)"} />
      ))}
    </Bar>
  );
}

export default function ChartBarNegative() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Change in stars</CardTitle>
        <CardDescription>Gained or lost each month. Drops round at the bottom.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ReferenceLine y={0} className="[&_line]:stroke-border" />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel hideIndicator />} />
            <Bars />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
