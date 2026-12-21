"use client";

import { CartesianGrid, LabelList, Line, LineChart, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  chartDot,
  ChartTooltip,
  ChartTooltipContent,
  useChartHighlight,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const data = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 173, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig;

/** The lines, each named at its end in place of a legend. */
function Series() {
  const motion = useChartMotion("line");
  const { opacity } = useChartHighlight();
  return (
    <>
      <Line
        dataKey="desktop"
        type="natural"
        stroke="var(--color-desktop)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("desktop") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      >
        <LabelList
          position="right"
          offset={10}
          fontSize={12}
          // Recharts reads valueAccessor only without a dataKey: name the line at its last point.
          valueAccessor={(_: unknown, index: number) => (index === data.length - 1 ? config.desktop.label : undefined)}
        />
      </Line>
      <Line
        dataKey="mobile"
        type="natural"
        stroke="var(--color-mobile)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("mobile") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      >
        <LabelList
          position="right"
          offset={10}
          fontSize={12}
          // Recharts reads valueAccessor only without a dataKey: name the line at its last point.
          valueAccessor={(_: unknown, index: number) => (index === data.length - 1 ? config.mobile.label : undefined)}
        />
      </Line>
    </>
  );
}

export default function ChartLineLabeled() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Labeled</CardTitle>
        <CardDescription>Each line named where it ends, so there&apos;s no legend to look up.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <LineChart accessibilityLayer data={data} margin={{ left: 12, right: 64 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Series />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
