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
  { month: "January", plan: 12 },
  { month: "February", plan: 12 },
  { month: "March", plan: 15 },
  { month: "April", plan: 15 },
  { month: "May", plan: 19 },
  { month: "June", plan: 24 },
];

const config = {
  plan: { label: "Seats", color: "var(--chart-1)" },
} satisfies ChartConfig;

/** The line, inside the chart so it can read its motion. */
function Series() {
  const motion = useChartMotion("line");
  const { opacity } = useChartHighlight();
  return (
    <>
      <Line
        dataKey="plan"
        type="step"
        stroke="var(--color-plan)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("plan") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
    </>
  );
}

export default function ChartLineStep() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Seats</CardTitle>
        <CardDescription>Seats on the team plan: a count that jumps, so the line steps.</CardDescription>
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
