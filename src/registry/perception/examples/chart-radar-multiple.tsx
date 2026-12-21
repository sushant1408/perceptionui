"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const data = [
  { measure: "Docs", current: 92, previous: 74 },
  { measure: "Speed", current: 78, previous: 81 },
  { measure: "Accessibility", current: 88, previous: 66 },
  { measure: "Motion", current: 95, previous: 72 },
  { measure: "Theming", current: 70, previous: 58 },
  { measure: "Size", current: 64, previous: 77 },
];
const config = {
  current: { label: "This release", color: "var(--chart-1)" },
  previous: { label: "Last release", color: "var(--chart-2)" },
} satisfies ChartConfig;
/** The shapes, inside the chart so they can read its motion. */
function Shapes() {
  const motion = useChartMotion("radar");
  return (
    <>
      <Radar
        dataKey="current"
        stroke="var(--color-current)"
        strokeWidth={2}
        fill="var(--color-current)"
        fillOpacity={0.25}
        {...motion}
      />
      <Radar
        dataKey="previous"
        stroke="var(--color-previous)"
        strokeWidth={2}
        fill="var(--color-previous)"
        fillOpacity={0.25}
        {...motion}
      />
    </>
  );
}

export default function ChartRadarMultiple() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>This release and the last</CardTitle>
        <CardDescription>Point at a series in the legend to see its shape alone.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-64">
          <RadarChart accessibilityLayer data={data} cy="45%" outerRadius="70%">
            <PolarGrid />
            <PolarAngleAxis dataKey="measure" />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Shapes />
          </RadarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
