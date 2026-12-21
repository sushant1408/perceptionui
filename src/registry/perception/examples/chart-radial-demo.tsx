"use client";

import { Cell, RadialBar, RadialBarChart } from "recharts";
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

/** The bars, inside the chart so they can read its motion and the legend's highlight. */
function Bars() {
  const motion = useChartMotion("radial");
  const { opacity } = useChartHighlight();
  return (
    <RadialBar dataKey="visitors" background cornerRadius={4} {...motion}>
      {data.map((row) => (
        <Cell key={row.browser} fill={row.fill} opacity={opacity(row.browser)} className="transition-opacity duration-150 ease-out" />
      ))}
    </RadialBar>
  );
}

export default function ChartRadialDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Browsers</CardTitle>
        <CardDescription>Visitors this month: each ring a browser, swept clockwise from the top.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-72">
          <RadialBarChart accessibilityLayer data={data} startAngle={90} endAngle={-270} cy="43%" innerRadius={26} outerRadius={98}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="browser" hideLabel />} />
            <ChartLegend content={<ChartLegendContent nameKey="browser" className="flex-wrap gap-x-4 gap-y-2" />} />
            <Bars />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
