"use client";

import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { ChartBar, type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent, useChartMotion } from "@/registry/perception/ui/chart";

const data = [
  { month: "January", visitors: 186 },
  { month: "February", visitors: 305 },
  { month: "March", visitors: 237 },
  { month: "April", visitors: 173 },
  { month: "May", visitors: 209 },
  { month: "June", visitors: 214 },
];

/** The month to point out: here, the busiest. */
const best = data.reduce((top, row) => (row.visitors > top.visitors ? row : top));

const config = {
  visitors: { label: "Visitors", color: "var(--chart-1)" },
} satisfies ChartConfig;

/** The bars, inside the chart so they can read its motion. Every month but the busiest steps back. */
function Bars() {
  const motion = useChartMotion("bar");
  return (
    <Bar dataKey="visitors" fill="var(--color-visitors)" shape={<ChartBar />} {...motion}>
      {data.map((row) => (
        <Cell key={row.month} fillOpacity={row.month === best.month ? 1 : 0.3} />
      ))}
      <LabelList
        position="top"
        offset={8}
        className="tabular-nums"
        fontSize={12}
        // Recharts reads valueAccessor only without a dataKey, and hands it a copy of the row.
        valueAccessor={(entry: { payload: (typeof data)[number] }) => (entry.payload.month === best.month ? entry.payload.visitors : undefined)}
      />
    </Bar>
  );
}

export default function ChartBarActive() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Busiest month</CardTitle>
        <CardDescription>One bar at full strength, the rest stepped back.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <BarChart accessibilityLayer data={data} margin={{ top: 24 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Bars />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
