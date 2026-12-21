"use client";

import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  chartDot,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartHighlight,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const data = [
  { month: "January", npm: 186, pnpm: 80, bun: 42 },
  { month: "February", npm: 205, pnpm: 132, bun: 58 },
  { month: "March", npm: 237, pnpm: 164, bun: 77 },
  { month: "April", npm: 213, pnpm: 190, bun: 96 },
  { month: "May", npm: 229, pnpm: 221, bun: 118 },
  { month: "June", npm: 244, pnpm: 252, bun: 141 },
];

const config = {
  npm: { label: "npm", color: "var(--chart-1)" },
  pnpm: { label: "pnpm", color: "var(--chart-2)" },
  bun: { label: "Bun", color: "var(--chart-3)" },
} satisfies ChartConfig;

/** The lines, inside the chart so they can read its motion and the legend's highlight. */
function Series() {
  const motion = useChartMotion("line");
  const { opacity } = useChartHighlight();
  return (
    <>
      <Line
        dataKey="npm"
        type="natural"
        stroke="var(--color-npm)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("npm") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
      <Line
        dataKey="pnpm"
        type="natural"
        stroke="var(--color-pnpm)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("pnpm") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
      <Line
        dataKey="bun"
        type="natural"
        stroke="var(--color-bun)"
        strokeWidth={2}
        dot={false}
        activeDot={chartDot}
        style={{ opacity: opacity("bun") }}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
    </>
  );
}

export default function ChartLineMultiple() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Installs by package manager</CardTitle>
        <CardDescription>Three series, named in the legend.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <LineChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Series />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
