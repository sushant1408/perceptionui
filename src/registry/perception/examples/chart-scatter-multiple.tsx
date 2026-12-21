"use client";

import { CartesianGrid, Scatter, ScatterChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const desktop = [
  { weight: 90, load: 240 },
  { weight: 124, load: 290 },
  { weight: 150, load: 312 },
  { weight: 182, load: 360 },
  { weight: 210, load: 395 },
  { weight: 244, load: 430 },
  { weight: 270, load: 472 },
  { weight: 305, load: 520 },
  { weight: 338, load: 548 },
  { weight: 372, load: 601 },
];

const mobile = [
  { weight: 96, load: 420 },
  { weight: 130, load: 515 },
  { weight: 158, load: 590 },
  { weight: 176, load: 652 },
  { weight: 214, load: 760 },
  { weight: 238, load: 810 },
  { weight: 276, load: 915 },
  { weight: 300, load: 980 },
  { weight: 342, load: 1090 },
  { weight: 380, load: 1180 },
];

// A no-break space, so Recharts never wraps the unit onto a line of its own.
const kilobytes = (value: number) => `${value}\u00a0KB`;
const milliseconds = (value: number) => `${value}\u00a0ms`;

const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
  weight: { label: "Weight (KB)" },
  load: { label: "Load (ms)" },
} satisfies ChartConfig;

/** The two sets of points, inside the chart so they can read its motion. The legend fades the other set. */
function Points() {
  const motion = useChartMotion("scatter");
  return (
    <>
      <Scatter name="desktop" data={desktop} fill="var(--color-desktop)" {...motion} />
      <Scatter name="mobile" data={mobile} fill="var(--color-mobile)" shape="diamond" {...motion} />
    </>
  );
}

export default function ChartScatterMultiple() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Load time by device</CardTitle>
        <CardDescription>The same pages on desktop and on mobile.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <ScatterChart accessibilityLayer margin={{ top: 8, right: 12 }}>
            <CartesianGrid />
            <XAxis type="number" dataKey="weight" name="weight" domain={["auto", "auto"]} tickFormatter={kilobytes} tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis type="number" dataKey="load" name="load" domain={["auto", "auto"]} tickFormatter={milliseconds} tickLine={false} axisLine={false} tickMargin={4} width={60} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel hideIndicator />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Points />
          </ScatterChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
