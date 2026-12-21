"use client";

import { Label, PolarRadiusAxis, RadialBar, RadialBarChart } from "recharts";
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

const data = [{ month: "June", desktop: 1260, mobile: 570 }];

const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig;

// RadialBar lists one legend item per data row, not per series, so the two series are named here.
const legend = (["desktop", "mobile"] as const).map((key) => ({ value: key, dataKey: key, color: `var(--color-${key})` }));

const total = data[0].desktop + data[0].mobile;
const count = new Intl.NumberFormat("en-US");

/** The two parts of the ring, inside the chart so they can read its motion and the legend's highlight. */
function Bars() {
  const motion = useChartMotion("radial");
  const { opacity } = useChartHighlight();
  return (
    <>
      <RadialBar
        dataKey="desktop"
        stackId="a"
        cornerRadius={4}
        fill="var(--color-desktop)"
        stroke="var(--card)"
        strokeWidth={2}
        opacity={opacity("desktop")}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
      <RadialBar
        dataKey="mobile"
        stackId="a"
        cornerRadius={4}
        fill="var(--color-mobile)"
        stroke="var(--card)"
        strokeWidth={2}
        opacity={opacity("mobile")}
        className="transition-opacity duration-150 ease-out"
        {...motion}
      />
    </>
  );
}

export default function ChartRadialStacked() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Stacked</CardTitle>
        <CardDescription>June&apos;s visitors as one ring, split by device.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-72">
          <RadialBarChart accessibilityLayer data={data} startAngle={90} endAngle={-270} innerRadius={72} outerRadius={104}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <ChartLegend content={() => <ChartLegendContent payload={legend} />} />
            <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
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
            </PolarRadiusAxis>
            <Bars />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
