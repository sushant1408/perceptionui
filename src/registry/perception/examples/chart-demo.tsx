"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  ChartBar,
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartMotion,
} from "@/registry/perception/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";

const installs = {
  "2025": [
    { month: "January", desktop: 186, mobile: 80 },
    { month: "February", desktop: 205, mobile: 120 },
    { month: "March", desktop: 237, mobile: 132 },
    { month: "April", desktop: 173, mobile: 190 },
    { month: "May", desktop: 209, mobile: 130 },
    { month: "June", desktop: 214, mobile: 140 },
  ],
  "2026": [
    { month: "January", desktop: 260, mobile: 150 },
    { month: "February", desktop: 305, mobile: 200 },
    { month: "March", desktop: 342, mobile: 238 },
    { month: "April", desktop: 290, mobile: 310 },
    { month: "May", desktop: 368, mobile: 265 },
    { month: "June", desktop: 412, mobile: 298 },
  ],
};

type Year = keyof typeof installs;

const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig;

/** The bars, inside the chart so they can read its motion. */
function Bars() {
  const motion = useChartMotion("bar");
  return (
    <>
      <Bar dataKey="desktop" fill="var(--color-desktop)" shape={<ChartBar />} {...motion} />
      <Bar dataKey="mobile" fill="var(--color-mobile)" shape={<ChartBar series={1} />} {...motion} />
    </>
  );
}

export default function ChartDemo() {
  const [year, setYear] = useState<Year>("2026");
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Installs</CardTitle>
        <CardDescription>Component installs by device, January to June.</CardDescription>
        <CardAction>
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            value={[year]}
            onValueChange={(value: string[]) => value[0] && setYear(value[0] as Year)}
            aria-label="Year"
          >
            <ToggleGroupItem value="2025">2025</ToggleGroupItem>
            <ToggleGroupItem value="2026">2026</ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <BarChart accessibilityLayer data={installs[year]} barGap={4}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month: string) => month.slice(0, 3)} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bars />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
