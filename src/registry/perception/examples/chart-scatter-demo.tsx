"use client";

import { CartesianGrid, Scatter, ScatterChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent, useChartMotion } from "@/registry/perception/ui/chart";

const data = [
  { weight: 84, load: 310 },
  { weight: 102, load: 360 },
  { weight: 118, load: 342 },
  { weight: 131, load: 420 },
  { weight: 146, load: 398 },
  { weight: 160, load: 470 },
  { weight: 172, load: 512 },
  { weight: 188, load: 455 },
  { weight: 205, load: 560 },
  { weight: 214, load: 604 },
  { weight: 236, load: 588 },
  { weight: 248, load: 662 },
  { weight: 262, load: 640 },
  { weight: 280, load: 735 },
  { weight: 297, load: 702 },
  { weight: 318, load: 810 },
  { weight: 334, load: 776 },
  { weight: 352, load: 868 },
  { weight: 376, load: 925 },
  { weight: 410, load: 980 },
];

// A no-break space, so Recharts never wraps the unit onto a line of its own.
const kilobytes = (value: number) => `${value}\u00a0KB`;
const milliseconds = (value: number) => `${value}\u00a0ms`;

const config = {
  pages: { label: "Pages", color: "var(--chart-1)" },
  weight: { label: "Weight (KB)" },
  load: { label: "Load (ms)" },
} satisfies ChartConfig;

/** The points, inside the chart so they can read its motion. */
function Points() {
  const motion = useChartMotion("scatter");
  return <Scatter name="pages" data={data} fill="var(--color-pages)" {...motion} />;
}

export default function ChartScatterDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Page weight and load time</CardTitle>
        <CardDescription>Each docs page, by its size and how long it takes to load.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <ScatterChart accessibilityLayer margin={{ top: 8, right: 12 }}>
            <CartesianGrid />
            <XAxis type="number" dataKey="weight" name="weight" domain={["auto", "auto"]} tickFormatter={kilobytes} tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis type="number" dataKey="load" name="load" domain={["auto", "auto"]} tickFormatter={milliseconds} tickLine={false} axisLine={false} tickMargin={4} width={60} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel hideIndicator />} />
            <Points />
          </ScatterChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
