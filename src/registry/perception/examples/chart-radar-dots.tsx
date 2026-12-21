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
  { measure: "Docs", score: 92 },
  { measure: "Speed", score: 78 },
  { measure: "Accessibility", score: 88 },
  { measure: "Motion", score: 95 },
  { measure: "Theming", score: 70 },
  { measure: "Size", score: 64 },
];
const config = {
  score: { label: "Score", color: "var(--chart-1)" },
} satisfies ChartConfig;
/** The shape, with a dot on each measure, inside the chart so it can read its motion. */
function Shapes() {
  const motion = useChartMotion("radar");
  return (
    <>
      <Radar
        dataKey="score"
        stroke="var(--color-score)"
        strokeWidth={2}
        fill="var(--color-score)"
        fillOpacity={0.25}
        dot={{ r: 4, fillOpacity: 1, stroke: "var(--card)", strokeWidth: 2 }}
        {...motion}
      />
    </>
  );
}

export default function ChartRadarDots() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>With dots</CardTitle>
        <CardDescription>A dot on each measure, ringed in the card color.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-64">
          <RadarChart accessibilityLayer data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="measure" />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Shapes />
          </RadarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
