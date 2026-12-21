"use client";

import { Bar, CartesianGrid, ComposedChart, Line, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  ChartBar,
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
  { month: "January", visitors: 186, average: 186 },
  { month: "February", visitors: 305, average: 246 },
  { month: "March", visitors: 237, average: 243 },
  { month: "April", visitors: 173, average: 238 },
  { month: "May", visitors: 209, average: 206 },
  { month: "June", visitors: 284, average: 222 },
  { month: "July", visitors: 312, average: 268 },
  { month: "August", visitors: 266, average: 287 },
];

const config = {
  visitors: { label: "Visitors", color: "var(--chart-1)" },
  average: { label: "3-month average", color: "var(--chart-2)" },
} satisfies ChartConfig;

/** The bars and the line, inside the chart so they can read its motion and the legend's highlight. */
function Series() {
  const bars = useChartMotion("bar");
  const line = useChartMotion("line");
  const { opacity } = useChartHighlight();
  return (
    <>
      <Bar dataKey="visitors" fill="var(--color-visitors)" shape={<ChartBar />} {...bars} />
      <Line
        dataKey="average"
        type="monotone"
        stroke="var(--color-average)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("average") }}
        className="transition-opacity duration-150 ease-out"
        {...line}
      />
    </>
  );
}

export default function ChartComposedDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Visitors</CardTitle>
        <CardDescription>Each month as a bar, the running average as a line.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <ComposedChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Series />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
