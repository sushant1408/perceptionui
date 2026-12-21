"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const data = [
  { month: "January", desktop: 186 },
  { month: "February", desktop: 305 },
  { month: "March", desktop: 237 },
  { month: "April", desktop: 273 },
  { month: "May", desktop: 209 },
  { month: "June", desktop: 214 },
];
const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
} satisfies ChartConfig;
/** The shape, inside the chart so it can read its motion. */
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
    </>
  );
}

export default function ChartRadarGridCircle() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Circle grid</CardTitle>
        <CardDescription>Rings instead of polygons behind the shape.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-64">
          <RadarChart accessibilityLayer data={data}>
            <PolarGrid gridType="circle" />
            <PolarAngleAxis dataKey="month" tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Shapes />
          </RadarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
