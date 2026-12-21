"use client";

import { Cell, Pie, PieChart, type PieLabelRenderProps } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartHighlight,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const data = [
  { browser: "chrome", visitors: 275, fill: "var(--color-chrome)" },
  { browser: "safari", visitors: 200, fill: "var(--color-safari)" },
  { browser: "firefox", visitors: 187, fill: "var(--color-firefox)" },
  { browser: "edge", visitors: 173, fill: "var(--color-edge)" },
  { browser: "other", visitors: 90, fill: "var(--color-other)" },
];

const config = {
  visitors: { label: "Visitors" },
  chrome: { label: "Chrome", color: "var(--chart-1)" },
  safari: { label: "Safari", color: "var(--chart-2)" },
  firefox: { label: "Firefox", color: "var(--chart-3)" },
  edge: { label: "Edge", color: "var(--chart-4)" },
  other: { label: "Other", color: "var(--chart-5)" },
} satisfies ChartConfig;

/** Each slice's count, just outside it, in the text color. */
function SliceLabel({ x, y, textAnchor, value }: PieLabelRenderProps) {
  return (
    <text x={x} y={y} textAnchor={textAnchor} dominantBaseline="central" className="fill-foreground text-xs tabular-nums">
      {value}
    </text>
  );
}

/** The slices, inside the chart so they can read its motion. */
function Slices() {
  const motion = useChartMotion("pie");
  const { opacity } = useChartHighlight();
  return (
    <Pie data={data} dataKey="visitors" nameKey="browser" outerRadius="72%" label={SliceLabel} labelLine={false} startAngle={90} endAngle={-270} {...motion}>
      {data.map((row) => (
        <Cell key={row.browser} fill={row.fill} stroke="var(--card)" strokeWidth={2} opacity={opacity(row.browser)} />
      ))}
    </Pie>
  );
}

export default function ChartPieLabeled() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>With labels</CardTitle>
        <CardDescription>Each slice&apos;s count, beside it.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-72">
          <PieChart accessibilityLayer>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="browser" hideLabel />} />
            <ChartLegend content={<ChartLegendContent nameKey="browser" className="flex-wrap gap-x-4 gap-y-2" />} />
            <Slices />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
