"use client";

import { CartesianGrid, Scatter, ScatterChart, XAxis, YAxis, ZAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent, useChartMotion } from "@/registry/perception/ui/chart";

const data = [
  { page: "Dialog", weight: 142, load: 380, visitors: 4200 },
  { page: "Select", weight: 168, load: 452, visitors: 3100 },
  { page: "Chart", weight: 356, load: 890, visitors: 2600 },
  { page: "Toast", weight: 120, load: 330, visitors: 2300 },
  { page: "Carousel", weight: 298, load: 760, visitors: 1500 },
  { page: "Calendar", weight: 264, load: 640, visitors: 1900 },
  { page: "Button", weight: 88, load: 260, visitors: 5100 },
  { page: "Sidebar", weight: 312, load: 705, visitors: 1200 },
  { page: "Tabs", weight: 104, load: 300, visitors: 2800 },
  { page: "Color Picker", weight: 388, load: 980, visitors: 900 },
];

// A no-break space, so Recharts never wraps the unit onto a line of its own.
const kilobytes = (value: number) => `${value}\u00a0KB`;
const milliseconds = (value: number) => `${value}\u00a0ms`;

const config = {
  pages: { label: "Pages", color: "var(--chart-1)" },
  weight: { label: "Weight (KB)" },
  load: { label: "Load (ms)" },
  visitors: { label: "Visitors" },
} satisfies ChartConfig;

/** The bubbles, inside the chart so they can read its motion. Their area follows the page's visitors. */
function Bubbles() {
  const motion = useChartMotion("scatter");
  return <Scatter name="pages" data={data} fill="var(--color-pages)" fillOpacity={0.6} stroke="var(--color-pages)" {...motion} />;
}

export default function ChartScatterBubble() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Where the slow pages are</CardTitle>
        <CardDescription>Bigger bubbles are pages with more visitors.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <ScatterChart accessibilityLayer margin={{ top: 12, right: 16 }}>
            <CartesianGrid />
            <XAxis type="number" dataKey="weight" name="weight" domain={["auto", "auto"]} tickFormatter={kilobytes} padding={{ left: 20, right: 20 }} tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis type="number" dataKey="load" name="load" domain={["auto", "auto"]} tickFormatter={milliseconds} padding={{ top: 16, bottom: 16 }} tickLine={false} axisLine={false} tickMargin={4} width={60} />
            <ZAxis type="number" dataKey="visitors" name="visitors" range={[60, 900]} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={(_, payload) => payload[0]?.payload?.page} hideIndicator />} />
            <Bubbles />
          </ScatterChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
