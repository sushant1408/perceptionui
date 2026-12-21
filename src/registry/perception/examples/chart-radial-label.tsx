"use client";

import { Cell, LabelList, RadialBar, RadialBarChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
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

const name = (row: (typeof data)[number]) => config[row.browser as keyof typeof config].label;

/** The bars, each named where it starts, inside the chart so they can read its motion. */
function Bars() {
  const motion = useChartMotion("radial");
  return (
    <RadialBar dataKey="visitors" background cornerRadius={4} {...motion}>
      {data.map((row) => (
        <Cell key={row.browser} fill={row.fill} />
      ))}
      {/* Text on a ring takes the ink it reads on: white on chart-3, black on the rest (5.5:1 or more). */}
      <LabelList
        position="insideStart"
        fontSize={11}
        className="fill-black!"
        // Recharts reads valueAccessor only without a dataKey.
        valueAccessor={(entry: { payload: (typeof data)[number] }) => (entry.payload.browser === "firefox" ? undefined : name(entry.payload))}
      />
      <LabelList
        position="insideStart"
        fontSize={11}
        className="fill-white!"
        valueAccessor={(entry: { payload: (typeof data)[number] }) => (entry.payload.browser === "firefox" ? name(entry.payload) : undefined)}
      />
    </RadialBar>
  );
}

export default function ChartRadialLabel() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Labeled</CardTitle>
        <CardDescription>Each ring named where it starts, in place of a legend.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-64">
          <RadialBarChart accessibilityLayer data={data} startAngle={90} endAngle={-270} innerRadius={30} outerRadius={110}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="browser" hideLabel />} />
            <Bars />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
