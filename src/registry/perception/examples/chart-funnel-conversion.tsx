"use client";

import { Funnel, FunnelChart, LabelList, type LabelProps } from "recharts";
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

const percent = new Intl.NumberFormat("en-US", { style: "percent" });

/** The share of visitors that reached the step, then the step's name. */
function Conversion({ x, y, width, height, value }: LabelProps) {
  const row = data.find((entry) => entry.step === value);
  if (!row) return null;
  return (
    <text x={Number(x) + Number(width) + 12} y={Number(y) + Number(height) / 2} dominantBaseline="middle" className="text-xs">
      <tspan className="fill-foreground font-medium tabular-nums">{percent.format(row.people / data[0].people)}</tspan>
      <tspan dx={6} className="fill-muted-foreground">
        {config[row.step as keyof typeof config].label}
      </tspan>
    </text>
  );
}

/** The steps, inside the chart so they can read its motion. */
function Steps() {
  const motion = useChartMotion("funnel");
  return (
    <Funnel data={data} dataKey="people" nameKey="step" stroke="var(--card)" strokeWidth={2} lastShapeType="rectangle" {...motion}>
      <LabelList dataKey="step" content={Conversion} />
    </Funnel>
  );
}

export default function ChartFunnelConversion() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Where people drop off</CardTitle>
        <CardDescription>The share of visitors who reached each step.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <FunnelChart accessibilityLayer margin={{ right: 168 }}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="step" hideLabel />} />
            <Steps />
          </FunnelChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
