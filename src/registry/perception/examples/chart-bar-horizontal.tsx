"use client";

import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { ChartBar, type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent, useChartMotion } from "@/registry/perception/ui/chart";

const data = [
  { component: "Dialog", installs: 412 },
  { component: "Button", installs: 368 },
  { component: "Select", installs: 291 },
  { component: "Tabs", installs: 236 },
  { component: "Tooltip", installs: 184 },
];

const config = {
  installs: { label: "Installs", color: "var(--chart-1)" },
} satisfies ChartConfig;

/** The bars, inside the chart so they can read its motion. */
function Bars() {
  const motion = useChartMotion("bar");
  return (
    <Bar dataKey="installs" fill="var(--color-installs)" shape={<ChartBar />} {...motion}>
      <LabelList dataKey="installs" position="right" offset={8} className="tabular-nums" fontSize={12} />
    </Bar>
  );
}

export default function ChartBarHorizontal() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Most installed</CardTitle>
        <CardDescription>Installs this week, by component.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <BarChart accessibilityLayer data={data} layout="vertical" margin={{ right: 40 }} barCategoryGap={10}>
            <XAxis type="number" dataKey="installs" hide />
            <YAxis type="category" dataKey="component" tickLine={false} axisLine={false} tickMargin={8} width={64} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Bars />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
