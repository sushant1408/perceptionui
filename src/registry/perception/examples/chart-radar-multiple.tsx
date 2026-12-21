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
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 273, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];
const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig;
/** The shapes, inside the chart so they can read its motion. */
function Shapes() {
  const motion = useChartMotion("radar");
  return (
    <>
      <Radar
        dataKey="desktop"
        stroke="var(--color-desktop)"
        strokeWidth={2}
        fill="var(--color-desktop)"
        fillOpacity={0.25}
        {...motion}
      />
      <Radar
        dataKey="mobile"
        stroke="var(--color-mobile)"
        strokeWidth={2}
        fill="var(--color-mobile)"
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
        <CardTitle>Desktop and mobile</CardTitle>
        <CardDescription>Point at a series in the legend to see its shape alone.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-64">
          <RadarChart accessibilityLayer data={data} cy="45%" outerRadius="70%">
            <PolarGrid />
            <PolarAngleAxis dataKey="month" tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Shapes />
          </RadarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
