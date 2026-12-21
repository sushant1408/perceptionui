"use client";

import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  chartDot,
  ChartTooltip,
  ChartTooltipContent,
  useChartHighlight,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const data = [
  { month: "January", stars: 186 },
  { month: "February", stars: 305 },
  { month: "March", stars: 237 },
  { month: "April", stars: 273 },
  { month: "May", stars: 309 },
  { month: "June", stars: 364 },
];

const config = {
  stars: { label: "Stars", color: "var(--chart-1)" },
} satisfies ChartConfig;

/** The line, inside the chart so it can read its motion. */
function Series() {
  const motion = useChartMotion("line");
  const { opacity } = useChartHighlight();
  return (
    <>
      <Line
        dataKey="stars"
        type="natural"
        stroke="var(--color-stars)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("stars") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
    </>
  );
}

export default function ChartLineDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Stars</CardTitle>
        <CardDescription>New stars on GitHub each month.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <LineChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Series />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
