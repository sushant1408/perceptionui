"use client";

import { Label, PolarAngleAxis, PolarRadiusAxis, RadialBar, RadialBarChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const goal = 250;
const data = [{ name: "stars", stars: 200, fill: "var(--color-stars)" }];

const config = {
  stars: { label: "Stars", color: "var(--chart-1)" },
} satisfies ChartConfig;

/** The bar, inside the chart so it can read its motion. Its length is its share of the goal. */
function Ring() {
  const motion = useChartMotion("radial");
  return <RadialBar dataKey="stars" background cornerRadius={8} {...motion} />;
}

export default function ChartRadialText() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Stars this month</CardTitle>
        <CardDescription>200 of the 250 goal, with the count in the middle.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-64">
          <RadialBarChart accessibilityLayer data={data} startAngle={90} endAngle={-270} innerRadius={80} outerRadius={110} barSize={16}>
            {/* A fixed domain, so the ring is full at the goal rather than at the value. */}
            <PolarAngleAxis type="number" domain={[0, goal]} tick={false} />
            <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
              <Label
                content={({ viewBox }) =>
                  viewBox && "cx" in viewBox && "cy" in viewBox ? (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-semibold tabular-nums">
                        {data[0].stars}
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 24} className="fill-muted-foreground text-xs">
                        of {goal} stars
                      </tspan>
                    </text>
                  ) : null
                }
              />
            </PolarRadiusAxis>
            <Ring />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
