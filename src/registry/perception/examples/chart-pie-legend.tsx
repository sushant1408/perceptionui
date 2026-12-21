"use client";

import { Cell, Pie, PieChart } from "recharts";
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
  { browser: "arc", visitors: 90, fill: "var(--color-arc)" },
  { browser: "other", visitors: 19, fill: "var(--color-other)" },
];

/** Five named browsers take the five chart colors; the rest fold into one gray slice. */
const config = {
  visitors: { label: "Visitors" },
  chrome: { label: "Chrome", color: "var(--chart-1)" },
  safari: { label: "Safari", color: "var(--chart-2)" },
  firefox: { label: "Firefox", color: "var(--chart-3)" },
  edge: { label: "Edge", color: "var(--chart-4)" },
  arc: { label: "Arc", color: "var(--chart-5)" },
  other: { label: "Other browsers and in-app views", color: "var(--muted-foreground)" },
} satisfies ChartConfig;

/** The slices, inside the chart so they can read its motion and the legend's highlight. */
function Slices() {
  const motion = useChartMotion("pie");
  const { opacity } = useChartHighlight();
  return (
    <Pie data={data} dataKey="visitors" nameKey="browser" startAngle={90} endAngle={-270} {...motion}>
      {data.map((row) => (
        <Cell key={row.browser} fill={row.fill} stroke="var(--card)" strokeWidth={2} opacity={opacity(row.browser)} className="transition-opacity duration-150 ease-out" />
      ))}
    </Pie>
  );
}

export default function ChartPieLegend() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>With a legend</CardTitle>
        <CardDescription>Point at a browser to pick out its slice.</CardDescription>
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
