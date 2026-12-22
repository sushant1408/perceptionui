"use client";

import { Funnel, FunnelChart, LabelList } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent, useChartMotion } from "@/registry/perception/ui/chart";

const data = [
  { step: "visited", people: 4200, fill: "var(--color-visited)" },
  { step: "read", people: 2650, fill: "var(--color-read)" },
  { step: "copied", people: 1480, fill: "var(--color-copied)" },
  { step: "installed", people: 910, fill: "var(--color-installed)" },
  { step: "starred", people: 320, fill: "var(--color-starred)" },
];

const config = {
  people: { label: "People" },
  visited: { label: "Visited the docs", color: "var(--chart-1)" },
  read: { label: "Read Installation", color: "var(--chart-2)" },
  copied: { label: "Copied the command", color: "var(--chart-3)" },
  installed: { label: "Installed", color: "var(--chart-4)" },
  starred: { label: "Starred the repo", color: "var(--chart-5)" },
} satisfies ChartConfig;

/** The steps, inside the chart so they can read its motion. Each names itself to its right. */
function Steps() {
  const motion = useChartMotion("funnel");
  return (
    <Funnel data={data} dataKey="people" nameKey="step" stroke="var(--card)" strokeWidth={2} lastShapeType="rectangle" {...motion}>
      <LabelList
        position="right"
        offset={12}
        dataKey="step"
        className="text-xs"
        // No-break spaces, so Recharts keeps each name on one line.
        formatter={(step) => `${config[step as keyof typeof config]?.label ?? step}`.replaceAll(" ", "\u00a0")}
      />
    </Funnel>
  );
}

export default function ChartFunnelDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>From visit to star</CardTitle>
        <CardDescription>How many people reached each step this month.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <FunnelChart accessibilityLayer margin={{ right: 136 }}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="step" hideLabel />} />
            <Steps />
          </FunnelChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
