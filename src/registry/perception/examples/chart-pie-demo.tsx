"use client";

import { Cell, Label, Pie, PieChart } from "recharts";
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

const total = data.reduce((sum, row) => sum + row.visitors, 0);
const count = new Intl.NumberFormat("en-US");

/** The slices, inside the chart so they can read its motion. The total sits in the hole. */
function Slices() {
  const motion = useChartMotion("pie");
  const { opacity } = useChartHighlight();
  return (
    <Pie data={data} dataKey="visitors" nameKey="browser" innerRadius={60} strokeWidth={2} startAngle={90} endAngle={-270} {...motion}>
      {data.map((row) => (
        <Cell key={row.browser} fill={row.fill} stroke="var(--card)" opacity={opacity(row.browser)} />
      ))}
      <Label
        content={({ viewBox }) =>
          viewBox && "cx" in viewBox && "cy" in viewBox ? (
            <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
              <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-2xl font-semibold tabular-nums">
                {count.format(total)}
              </tspan>
              <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 22} className="fill-muted-foreground text-xs">
                Visitors
              </tspan>
            </text>
          ) : null
        }
      />
    </Pie>
  );
}

export default function ChartPieDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Browsers</CardTitle>
        <CardDescription>Visitors to the docs this month, by browser.</CardDescription>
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
