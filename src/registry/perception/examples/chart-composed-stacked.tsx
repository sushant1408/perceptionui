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
  { month: "January", returning: 120, new: 66, previous: 142 },
  { month: "February", returning: 168, new: 92, previous: 175 },
  { month: "March", returning: 151, new: 86, previous: 190 },
  { month: "April", returning: 110, new: 63, previous: 168 },
  { month: "May", returning: 139, new: 70, previous: 182 },
  { month: "June", returning: 156, new: 84, previous: 201 },
];

const config = {
  returning: { label: "Returning", color: "var(--chart-1)" },
  new: { label: "New", color: "var(--chart-2)" },
  // A reference, not a third series: it wears the neutral text color so the bars keep the series colors.
  previous: { label: "Last year", color: "var(--muted-foreground)" },
} satisfies ChartConfig;

/**
 * The stacked bars and last year's line, inside the chart so they can read its motion and the
 * legend's highlight. A 2px card-colored edge parts the segments.
 */
function Series() {
  const bars = useChartMotion("bar");
  const line = useChartMotion("line");
  const { opacity } = useChartHighlight();
  return (
    <>
      <Bar dataKey="returning" stackId="a" fill="var(--color-returning)" stroke="var(--card)" strokeWidth={2} shape={<ChartBar square />} {...bars} />
      <Bar dataKey="new" stackId="a" fill="var(--color-new)" stroke="var(--card)" strokeWidth={2} shape={<ChartBar />} {...bars} />
      <Line
        dataKey="previous"
        type="monotone"
        stroke="var(--color-previous)"
        strokeWidth={2}
        strokeDasharray="4 4"
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("previous") }}
        className="transition-opacity duration-150 ease-out"
        {...line}
      />
    </>
  );
}

export default function ChartComposedStacked() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>This year against last</CardTitle>
        <CardDescription>Visitors split into returning and new, with last year&apos;s total as a dashed line.</CardDescription>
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
